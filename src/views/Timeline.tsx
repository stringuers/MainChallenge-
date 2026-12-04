import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { WORLDS, YEAR_END, YEAR_PIVOT, YEAR_START, exhibit, worldOf } from '../data';
import { EvidenceTag } from '../components/Evidence';
import { Motif } from '../components/Motif';
import { use3D, useDocumentTitle, useReducedMotion } from '../lib/hooks';
import { replaceSilently } from '../lib/router';
import { sound } from '../lib/sound';
import { actions, notify, useAtlas } from '../lib/store';
import { exhibitsAt, laneNeighbours, positionOf, resolveStop, step, stopKey, takeReturn, timelinePath } from '../lib/timeline';
import type { Position, Stop } from '../lib/timeline';
import { BhInstrument, BioInstrument, GwInstrument, JwstInstrument } from './timeline/Instruments';
import { Minimap, MovePad } from './timeline/Navigator';
import { Panel } from './timeline/Panel';
import { SpacePlan } from './timeline/SpacePlan';
import type { BhParams, GwParams, JwstParams, TimelineScene } from './timeline/TimelineScene';

// l'interaction HTML/SVG complète, pour la version sans WebGL (chargée seulement si besoin)
const LazyInteractive = lazy(() => import('../interactives').then((m) => ({ default: m.ExhibitInteractive })));

/**
 * OPEN SPACE — on se déplace dans le musée : six chemins parallèles (les mondes), traversés par l'allée de 2026.
 *
 * Une POSITION (année + monde) et, éventuellement, un objet ÉPINGLÉ.
 * - Se déplacer (flèches, commandes à l'écran, clic au sol, plan) ne fait qu'avancer : rien n'est épinglé.
 * - Survoler ou focaliser un repère en donne l'APERÇU, sans bouger la caméra.
 * - Cliquer, toucher ou Entrée ÉPINGLE l'objet : la caméra vient l'inspecter de face. Échap referme.
 * L'adresse suit : #/chronologie/2022/jwst (épinglé) ou #/chronologie/2022/transformation (position).
 */
export default function Timeline({ year, id }: { year?: number; id?: string }) {
  useDocumentTitle('Open Space');
  const reduced = useReducedMotion();
  const available3D = use3D();
  const [failed3D, setFailed3D] = useState(false);
  const three = available3D && !failed3D;
  const { prefs, discovered } = useAtlas();

  const [selected, setSelected] = useState<Stop>(() => resolveStop(year, id));
  const [preview, setPreview] = useState<Stop | null>(null);
  const [checkpoint, setCheckpoint] = useState<Stop | null>(() => history.state?.spaceCheckpoint ?? null);
  const [planOpen, setPlanOpen] = useState(false);
  const [announce, setAnnounce] = useState('');
  /** Sens du dernier déplacement, rappelé dans la légende (« → depuis 2021 », « ↑ depuis L'Inconnu »). */
  const [trip, setTrip] = useState<string | null>(null);

  // paramètres des instruments, conservés pendant toute la visite
  const [gw, setGw] = useState<GwParams>({ t: 0.12 });
  const [bh, setBh] = useState<BhParams>({ ring: false, shadow: false, earth: false });
  const [jw, setJw] = useState<JwstParams>({ unfold: 0, part: null });
  const [bio, setBio] = useState({ target: 'tempere' });

  const pos = positionOf(selected);
  const posRef = useRef(pos);
  posRef.current = pos;
  const pinned = selected.id ? exhibit(selected.id) : undefined;
  const here = exhibitsAt(pos);
  // ce que la scène présente : l'objet épinglé, sinon ce qui se tient à cette position
  const sceneTarget: Stop = pinned ? selected : { year: pos.year, world: pos.world, id: here[0]?.id };
  const previewing = !!preview && stopKey(preview) !== stopKey(selected);
  const selKey = stopKey(selected);

  // adresse : la sélection remplace l'entrée courante (pas d'historique à rallonge pendant l'exploration)
  useEffect(() => {
    replaceSilently(timelinePath(selected));
  }, [selKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // une vraie navigation vers une autre adresse de la frise (lien, saisie, Retour) resynchronise la sélection
  const propKey = `${year ?? ''}/${id ?? ''}`;
  const firstProp = useRef(true);
  useEffect(() => {
    if (firstProp.current) {
      firstProp.current = false;
      return;
    }
    const s = resolveStop(year, id);
    setSelected((cur) => (stopKey(cur) === stopKey(s) ? cur : s));
    setPreview(null);
  }, [propKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // la sélection silencieuse ne change pas les propriétés : on écoute aussi chaque navigation réelle vers la frise
  useEffect(() => {
    const onHash = () => {
      const [view, y, k] = location.hash.replace(/^#\/?/, '').split('/');
      if (view !== 'chronologie') return;
      const s = resolveStop(y ? Number(y) : undefined, k);
      setSelected((cur) => (stopKey(cur) === stopKey(s) ? cur : s));
      setPreview(null);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // retour depuis une exposition : même année, même monde, même objet, focus sur « Ouvrir l'exposition »
  const returnPosition = useRef<ReturnType<typeof takeReturn>>(null);
  useLayoutEffect(() => {
    returnPosition.current ??= takeReturn(selected.id);
    const back = returnPosition.current;
    if (!back) return;
    window.scrollTo(0, back.scrollY);
    const raf = requestAnimationFrame(() => {
      document.querySelector<HTMLElement>('.tl-panel .btn-primary')?.focus({ preventScroll: true });
      window.scrollTo(0, back.scrollY);
    });
    return () => cancelAnimationFrame(raf);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /** Épingler un objet (ou une année). */
  const select = useCallback((s: Stop) => {
    setSelected(s);
    setPreview(null);
    setPlanOpen(false);
    setTrip(null);
    const e = s.id ? exhibit(s.id) : undefined;
    setAnnounce(e ? `Épinglé : ${e.title}, ${s.year}, ${worldOf(e.world).name}.` : `${s.year}.`);
  }, []);

  /** Se déplacer sans épingler : le long du chemin (années) ou en travers (mondes). */
  const move = useCallback((p: Position) => {
    const from = posRef.current;
    if (from.world !== p.world) {
      const up = WORLDS.findIndex((w) => w.id === p.world) < WORLDS.findIndex((w) => w.id === from.world);
      setTrip(`${up ? '↑' : '↓'} depuis ${worldOf(from.world).name}${from.year !== p.year ? `, ${from.year}` : ''}`);
    } else if (from.year !== p.year) setTrip(`${p.year > from.year ? '→' : '←'} depuis ${from.year}`);
    setSelected({ year: p.year, world: p.world });
    setPreview(null);
    const list = exhibitsAt(p);
    setAnnounce(`${worldOf(p.world).name}, ${p.year}.${list.length ? ` Ici : ${list.map((e) => e.title).join(', ')}. Entrée pour épingler.` : ' Aucune salle ici.'}`);
  }, []);

  const stageRef = useRef<HTMLElement>(null);
  /** Fermer l'inspection : on reste à la même position, la caméra recule pour montrer le chemin. */
  const close = useCallback(() => {
    setSelected((cur) => {
      const p = positionOf(cur);
      return { year: p.year, world: p.world };
    });
    setPreview(null);
    setTrip(null);
    setAnnounce('Visite reprise. Déplacez-vous avec les flèches ou les commandes à l’écran.');
    stageRef.current?.focus({ preventScroll: true });
  }, []);

  const detour = (s: Stop) => {
    if (!checkpoint) {
      history.replaceState({ ...history.state, spaceCheckpoint: selected }, '');
      setCheckpoint(selected);
    }
    select(s);
  };

  const engage = useCallback(() => {
    if (!pinned) return;
    if (actions.discover(pinned.id)) {
      notify(`Fragment restauré : ${pinned.short}, ${pinned.year}.`);
      sound.discovery();
    }
  }, [pinned]);

  // clavier : flèches pour se déplacer, Maj + flèche pour le jalon suivant, Entrée pour épingler, Échap pour fermer
  const live = useRef({ pos, pinned, here, planOpen });
  live.current = { pos, pinned, here, planOpen };
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.defaultPrevented || ev.altKey || ev.ctrlKey || ev.metaKey) return;
      if (document.documentElement.classList.contains('traversee-active')) return;
      const t = ev.target as HTMLElement;
      if (!(t === document.body || t.id === 'contenu' || t.closest('.tl'))) return;
      if (t.closest('input, textarea, select, [contenteditable="true"], dialog')) return;
      const { pos: p, pinned: pin, here: list, planOpen: plan } = live.current;
      if (ev.key === 'Escape') {
        if (plan) setPlanOpen(false);
        else if (pin) close();
        else return;
        ev.preventDefault();
        return;
      }
      // les commandes d'un instrument, le plan et l'inspecteur gardent leurs propres touches
      if (t.closest('.tl-instrument, .space-plan, .tl-panel, .tl-flat-ix, .ix')) return;
      let next: Position | null = null;
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
        const fwd = ev.key === 'ArrowRight';
        if (ev.shiftKey) {
          const n = laneNeighbours(p)[fwd ? 'next' : 'prev'];
          next = n ? { year: n.year, world: p.world } : null;
        } else next = step(p, fwd ? 1 : -1, 0);
      } else if (ev.key === 'ArrowUp') next = step(p, 0, -1);
      else if (ev.key === 'ArrowDown') next = step(p, 0, 1);
      else if (ev.key === 'Home') next = { year: YEAR_START, world: p.world };
      else if (ev.key === 'End') next = { year: YEAR_END, world: p.world };
      else if (ev.key === 'Enter' && !t.closest('button, a, summary')) {
        if (!pin && list[0]) {
          ev.preventDefault();
          select({ year: list[0].year, id: list[0].id });
        }
        return;
      }
      if (!next) return;
      ev.preventDefault();
      if (next.year !== p.year || next.world !== p.world || pin) move(next);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close, move, select]);

  const shown = previewing && preview ? preview : sceneTarget;
  const state = previewing ? 'preview' : pinned ? 'pinned' : 'here';
  const plan = (flat: boolean) => (
    <SpacePlan discovered={discovered} selected={selected} world={pos.world} flat={flat} onSelect={select} onMove={move} onPreview={setPreview} />
  );

  return (
    <div className={`tl open-space${three ? ' is-3d' : ' is-2d'}${pinned ? ' is-inspecting' : ''}`}>
      <header className="tl-head">
        <h1>
          Open <em>Space</em>
        </h1>
        <p className="space-where" aria-hidden="true">
          <span className="space-where-world" style={{ color: worldOf(pos.world).accent }}>
            {worldOf(pos.world).name}
          </span>
          <span className={`space-where-year${pos.year === YEAR_PIVOT ? ' is-pivot' : ''}`}>{pos.year}</span>
        </p>
        <button
          type="button"
          className="space-mode"
          aria-pressed={!three}
          onClick={() => actions.setPrefs({ accessible: !prefs.accessible })}
          disabled={failed3D || (!available3D && !prefs.accessible)}
        >
          {three ? 'Mode 2D' : 'Revenir à la 3D'}
        </button>
      </header>

      {!three && plan(true)}

      <p className="sr-only" role="status" aria-live="polite">
        {announce}
      </p>

      <div className="tl-main">
        <section
          ref={stageRef}
          tabIndex={-1}
          className={`tl-stage${previewing ? ' is-previewing' : ''}${three ? '' : ' is-flat'}`}
          aria-label={`Open Space : ${worldOf(pos.world).name}, ${pos.year}`}
          aria-describedby="tl-keys"
        >
          {three ? (
            <Scene3D
              onSelect={select}
              onMove={move}
              onFailure={() => setFailed3D(true)}
              shown={sceneTarget}
              inspect={!!pinned}
              previewId={previewing ? preview?.id : undefined}
              reduced={reduced}
              gw={gw}
              bh={bh}
              jw={jw}
              bio={bio.target}
              onPick={(part) => setJw((p) => ({ ...p, part: p.part === part ? null : part }))}
            >
              <Caption shown={shown} pos={pos} state={state} trip={trip} />
              {checkpoint && (
                <button
                  type="button"
                  className="space-checkpoint"
                  onClick={() => {
                    history.replaceState({ ...history.state, spaceCheckpoint: null }, '');
                    setCheckpoint(null);
                    select(checkpoint);
                  }}
                >
                  Reprendre le parcours · {checkpoint.year} · {checkpoint.id && exhibit(checkpoint.id)?.short}
                </button>
              )}
              <Minimap pos={pos} pinned={pinned?.id} preview={previewing ? preview?.id : undefined} open={planOpen} onToggle={() => setPlanOpen((v) => !v)} onMove={move} />
              <MovePad pos={pos} onMove={move} />
              {planOpen && (
                <div className="tl-plan-overlay" id="tl-plan" onPointerLeave={() => setPreview(null)}>
                  <button type="button" className="tl-plan-close" onClick={() => setPlanOpen(false)}>
                    Fermer le plan
                  </button>
                  {plan(false)}
                </div>
              )}
            </Scene3D>
          ) : (
            <>
              <Caption shown={shown} pos={pos} state={state} trip={trip} />
              <FlatStage shown={shown} pinned={!!pinned && !previewing} onPin={() => here[0] && select({ year: here[0].year, id: here[0].id })} onEngage={engage} />
            </>
          )}
          {three && pinned && (
            <div className={`tl-instrument${previewing ? ' is-muted' : ''}`} inert={previewing || undefined}>
              <Instrument stop={selected} reduced={reduced} gw={gw} setGw={setGw} bh={bh} setBh={setBh} jw={jw} setJw={setJw} bio={bio.target} setBio={(t) => setBio({ target: t })} onEngage={engage} />
            </div>
          )}
        </section>
        <Panel key={selKey} selected={selected} pos={pos} discovered={discovered} onSelect={select} onDetour={detour} onClose={close} />
      </div>
    </div>
  );
}

/** Légende de la scène : où l'on est, et ce que l'on regarde (aperçu, objet épinglé, ou ce qui se tient ici). */
function Caption({ shown, pos, state, trip }: { shown: Stop; pos: Position; state: 'preview' | 'pinned' | 'here'; trip?: string | null }) {
  const e = shown.id ? exhibit(shown.id) : undefined;
  const w = worldOf(e?.world ?? pos.world);
  const y = e?.year ?? pos.year;
  return (
    <div className={`tl-caption is-${state}`} aria-hidden="true">
      <p className="tl-cap-state">{state === 'preview' ? 'Aperçu' : state === 'pinned' ? 'Épinglé' : 'Vous êtes ici'}</p>
      <p className={`tl-cap-year${y === YEAR_PIVOT ? ' is-pivot' : ''}`}>{y}</p>
      <p className="tl-cap-world" style={{ color: w.accent }}>
        {w.name}
        {state === 'here' && trip && <span className="tl-cap-trip">{trip}</span>}
      </p>
      {e ? (
        <>
          <p className="tl-cap-title">{e.title}</p>
          <p className="tl-cap-date">{e.dateLabel}</p>
          <EvidenceTag evidence={e.evidence} />
          {state === 'here' && <p className="tl-cap-cta">Entrée ou clic sur l’objet pour l’épingler</p>}
        </>
      ) : (
        <p className="tl-cap-title">{pos.year === YEAR_PIVOT ? 'L’allée de 2026 : la bascule' : 'Aucune salle ici'}</p>
      )}
    </div>
  );
}

function Scene3D({
  onSelect,
  onMove,
  onFailure,
  shown,
  inspect,
  previewId,
  reduced,
  gw,
  bh,
  jw,
  bio,
  onPick,
  children,
}: {
  onSelect: (s: Stop) => void;
  onMove: (p: Position) => void;
  onFailure: () => void;
  shown: Stop;
  inspect: boolean;
  previewId?: string;
  reduced: boolean;
  gw: GwParams;
  bh: BhParams;
  jw: JwstParams;
  bio: string;
  onPick: (part: string) => void;
  children: ReactNode;
}) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<TimelineScene | null>(null);
  const [ready, setReady] = useState(false);
  const [overview, setOverview] = useState(false);
  const [failed, setFailed] = useState(false);
  const cbs = useRef({ onPick, onSelect, onMove });
  cbs.current = { onPick, onSelect, onMove };
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  // un seul moteur de rendu pour tout l'Open Space ; libéré en quittant la vue
  useEffect(() => {
    let gone = false;
    let sc: TimelineScene | null = null;
    import('./timeline/TimelineScene')
      .then((m) => {
        if (gone || !host.current) return;
        sc = m.createTimelineScene(host.current, {
          reduced: reducedRef.current,
          onSelect: (stop) => {
            setOverview(false);
            cbs.current.onSelect(stop);
          },
          onMove: (p) => {
            setOverview(false);
            cbs.current.onMove(p);
          },
        });
        sc.onPick((p) => cbs.current.onPick(p));
        scene.current = sc;
        setReady(true);
      })
      .catch(() => {
        if (!gone) {
          setFailed(true);
          onFailure();
        }
      });
    return () => {
      gone = true;
      sc?.dispose();
      scene.current = null;
      setReady(false);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (ready) scene.current?.show(shown);
  }, [ready, stopKey(shown)]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (ready) scene.current?.setInspect(inspect);
  }, [ready, inspect]);
  useEffect(() => {
    if (ready) scene.current?.preview(previewId ?? null);
  }, [ready, previewId]);
  useEffect(() => {
    if (ready) scene.current?.setReduced(reduced);
  }, [ready, reduced]);
  useEffect(() => {
    if (ready) scene.current?.set('gw', gw);
  }, [ready, gw]);
  useEffect(() => {
    if (ready) scene.current?.set('blackhole', bh);
  }, [ready, bh]);
  useEffect(() => {
    if (ready) scene.current?.set('jwst', jw);
  }, [ready, jw]);
  useEffect(() => {
    if (ready) scene.current?.set('f-biosignatures', { target: bio });
  }, [ready, bio]);
  useEffect(() => {
    if (ready) scene.current?.setOverview(overview);
  }, [ready, overview]);
  // se déplacer ou épingler quitte la vue d'ensemble
  useEffect(() => setOverview(false), [stopKey(shown), inspect]); // eslint-disable-line react-hooks/exhaustive-deps

  const e = shown.id ? exhibit(shown.id) : undefined;
  return (
    <div className="tl-canvas">
      {(!ready || failed) && (
        <div className="tl-placeholder" aria-hidden="true">
          <Motif world={e?.world ?? 'inconnu'} />
          {!failed && <p className="obs-loading">Ouverture de la scène…</p>}
        </div>
      )}
      <div className="tl-host" ref={host} />
      {children}
      {ready && (
        <button type="button" className="space-camera" aria-pressed={overview} onClick={() => setOverview(!overview)}>
          {overview ? 'Revenir au chemin' : 'Vue d’ensemble'}
        </button>
      )}
    </div>
  );
}

/** Sans WebGL : un motif pour l'aperçu et l'exploration, l'interaction HTML/SVG complète pour l'objet épinglé. */
function FlatStage({ shown, pinned, onPin, onEngage }: { shown: Stop; pinned: boolean; onPin: () => void; onEngage: () => void }) {
  const e = shown.id ? exhibit(shown.id) : undefined;
  if (!e || !pinned) {
    return (
      <div className="tl-flat">
        <Motif world={e?.world ?? shown.world ?? 'inconnu'} className={e && e.evidence !== 'histoire' ? 'is-future' : ''} />
        {e && (
          <button type="button" className="btn-line" onClick={onPin}>
            Épingler : {e.short}
          </button>
        )}
      </div>
    );
  }
  return (
    <div className="tl-flat tl-flat-ix">
      <Suspense fallback={<p className="loading">Chargement de l’interaction…</p>}>
        <LazyInteractive e={e} onEngage={onEngage} />
      </Suspense>
    </div>
  );
}

function Instrument(props: {
  stop: Stop;
  reduced: boolean;
  gw: GwParams;
  setGw: (p: GwParams) => void;
  bh: BhParams;
  setBh: (p: BhParams) => void;
  jw: JwstParams;
  setJw: (p: JwstParams) => void;
  bio: string;
  setBio: (t: string) => void;
  onEngage: () => void;
}) {
  const { stop, onEngage } = props;
  const e = useMemo(() => (stop.id ? exhibit(stop.id) : undefined), [stop.id]);
  switch (stop.id) {
    case 'gw':
      return <GwInstrument p={props.gw} set={props.setGw} reduced={props.reduced} onEngage={onEngage} />;
    case 'blackhole':
      return <BhInstrument p={props.bh} set={props.setBh} onEngage={onEngage} />;
    case 'jwst':
      return <JwstInstrument p={props.jw} set={props.setJw} reduced={props.reduced} onEngage={onEngage} />;
    case 'f-biosignatures':
      return <BioInstrument target={props.bio} onTarget={props.setBio} onEngage={onEngage} />;
  }
  if (!e) return null;
  return (
    <p className="ins-text ins-generic">
      <span>
        Évocation stylisée · {worldOf(e.world).name}
        {e.evidence !== 'histoire' ? ' · dessinée en esquisse : ce futur n’a pas eu lieu' : ''}.
      </span>{' '}
      Faites-la tourner ; l’interaction scientifique complète vous attend dans l’exposition.
    </p>
  );
}
