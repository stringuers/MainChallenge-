import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { EXHIBITS, EVIDENCE_LABEL, worldOf } from '../data';
import { go, href, useRoute } from '../lib/router';
import { actions, onNotice, useAtlas } from '../lib/store';
import { sound } from '../lib/sound';
import { EvidenceTag } from './Evidence';

const PRIMARY = [
  { to: '/chronologie', label: 'Open Space', match: ['chronologie'] },
  { to: '/observatoire', label: 'Observatoire', match: ['observatoire'] },
  { to: '/mondes', label: 'Les six mondes', short: 'Mondes', match: ['mondes'] },
  { to: '/carnet', label: 'Carnet de mémoire', short: 'Carnet', match: ['carnet'] },
];

const SECONDARY = [
  { to: '/laboratoire', label: 'Laboratoire des possibles' },
  { to: '/liens', label: 'Tout est lié' },
  { to: '/2046', label: 'Finale 2046' },
  { to: '/sources', label: 'Sources' },
  { to: '/accessibilite', label: 'Accessibilité' },
  { to: '/a-propos', label: 'À propos' },
];

function normalise(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState('');
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  const results = useMemo(() => {
    const n = normalise(q.trim());
    if (!n) return EXHIBITS;
    return EXHIBITS.filter((e) =>
      normalise(`${e.title} ${e.short} ${e.hook} ${e.year} ${worldOf(e.world).name} ${EVIDENCE_LABEL[e.evidence]} ${e.contributors}`).includes(n),
    );
  }, [q]);
  return (
    <dialog ref={ref} className="search" onClose={onClose} aria-labelledby="search-title">
      <div className="search-head">
        <h2 id="search-title">Recherche</h2>
        <button type="button" className="btn-text" onClick={onClose}>
          Fermer
        </button>
      </div>
      <label className="search-field">
        <span>Une réussite, une année, un monde, un nom</span>
        <input type="text" inputMode="search" enterKeyHint="search" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} placeholder="CRISPR, 2015, Planète, Yamanaka…" autoFocus />
      </label>
      <p className="search-count" role="status">
        {results.length} {results.length > 1 ? 'résultats' : 'résultat'}
      </p>
      <ul className="search-results">
        {results.map((e) => (
          <li key={e.id}>
            <a
              href={href(`/expo/${e.id}`)}
              onClick={() => {
                onClose();
              }}
            >
              <span className="sr-year">{e.year}</span>
              <span className="sr-title">{e.title}</span>
              <span className="sr-meta">
                {worldOf(e.world).name} · <EvidenceTag evidence={e.evidence} compact />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </dialog>
  );
}

function Toast() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    let t: number | undefined;
    const off = onNotice((n) => {
      setMsg(n.text);
      window.clearTimeout(t);
      t = window.setTimeout(() => setMsg(null), 5200);
    });
    return () => {
      off();
      window.clearTimeout(t);
    };
  }, []);
  return (
    <div className="toast-zone" role="status" aria-live="polite">
      {msg && (
        <div className="toast">
          <span className="toast-mark" aria-hidden="true" />
          <span>{msg}</span>
          <a href={href('/carnet')}>Voir le carnet</a>
        </div>
      )}
    </div>
  );
}

export function Shell({ children, bare = false }: { children: ReactNode; bare?: boolean }) {
  const { parts, path } = useRoute();
  const { prefs, discovered } = useAtlas();
  const [searching, setSearching] = useState(false);
  const [menu, setMenu] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const first = parts[0] ?? '';

  // À chaque changement de vue : haut de page, focus sur le contenu, menu refermé.
  // Dans la frise, changer de jalon n'est pas changer de vue : le focus reste sur la frise.
  const viewKey = first === 'chronologie' ? first : `${first}/${parts[1] ?? ''}`;
  useEffect(() => {
    setMenu(false);
    setSearching(false);
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
    sound.transition();
  }, [viewKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    sound.setVolume(prefs.volume);
  }, [prefs.volume]);

  useEffect(() => {
    document.documentElement.dataset.reading = prefs.reading;
    document.documentElement.dataset.motion = prefs.motion === 'reduced' || prefs.accessible ? 'reduced' : 'auto';
  }, [prefs.reading, prefs.motion, prefs.accessible]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // la traversée hors ligne occupe l'écran : les raccourcis du musée se taisent
      if (document.documentElement.classList.contains('traversee-active')) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === '/' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setSearching(true);
      }
      if (e.key === 'Escape') setMenu(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const toggleSound = () => {
    const on = !prefs.sound;
    actions.setPrefs({ sound: on });
    sound.setEnabled(on);
  };

  const count = Object.keys(discovered).length;

  return (
    <div className={`shell${bare ? ' shell-bare' : ''}`} data-route={first || 'ouverture'}>
      <a className="skip" href="#contenu" onClick={(e) => { e.preventDefault(); mainRef.current?.focus(); }}>
        Aller au contenu
      </a>

      {!bare && (
        <header className="top">
          <a className="mark" href={href('/chronologie')} aria-label="2046 — L’Atlas des possibles, retour à la frise du temps">
            <span className="mark-year">2046</span>
            <span className="mark-name">L’Atlas des possibles</span>
          </a>

          <nav className="primary" aria-label="Navigation principale">
            {PRIMARY.map((p) => (
              <a key={p.to} href={href(p.to)} aria-current={p.match.includes(first) ? 'page' : undefined}>
                <span className="nav-long">{p.label}</span>
                <span className="nav-short">{p.short ?? p.label}</span>
                {p.to === '/carnet' && count > 0 && <span className="nav-count" aria-label={`${count} fragments restaurés`}>{count}</span>}
              </a>
            ))}
          </nav>

          <div className="tools">
            <button type="button" className="tool" onClick={() => setSearching(true)} aria-keyshortcuts="/">
              Recherche
            </button>
            <button type="button" className="tool" onClick={toggleSound} aria-pressed={prefs.sound}>
              Son : {prefs.sound ? 'activé' : 'coupé'}
            </button>
            <button type="button" className="tool tool-menu" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-controls="menu-secondaire">
              Menu
            </button>
          </div>

          {menu && (
            <div className="menu" id="menu-secondaire">
              <nav aria-label="Navigation secondaire">
                {SECONDARY.map((s) => (
                  <a key={s.to} href={href(s.to)} aria-current={path.startsWith(s.to) ? 'page' : undefined}>
                    {s.label}
                  </a>
                ))}
                {/* DocAgent : pages statiques sous /conservateur/, API Python sur /api (voir vercel.json) */}
                <a href="./conservateur/">Le Conservateur · DocAgent ↗</a>
              </nav>
              <div className="menu-sound">
                <label>
                  <span>Volume</span>
                  <input type="range" min={0} max={1} step={0.05} value={prefs.volume} onChange={(e) => actions.setPrefs({ volume: Number(e.target.value) })} />
                </label>
                <p>Le musée reste entièrement compréhensible sans le son.</p>
              </div>
              <button type="button" className="btn-text" onClick={() => { go('/'); }}>
                Revoir l’ouverture
              </button>
            </div>
          )}
        </header>
      )}

      <main id="contenu" ref={mainRef} tabIndex={-1}>
        {children}
      </main>

      <SearchDialog open={searching} onClose={() => setSearching(false)} />
      <Toast />
    </div>
  );
}
