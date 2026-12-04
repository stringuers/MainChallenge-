import type { Exhibit } from '../data';
import { Chirp } from './Chirp';
import { Compare } from './Compare';
import { Future } from './Future';
import { Jwst } from './Jwst';
import { Mechanism } from './Mechanism';
import { Network } from './Network';
import { Ring } from './Ring';
import { Signal } from './Signal';
import { Spectrum } from './Spectrum';
import { Story } from './Story';
import { SystemMap } from './SystemMap';

/**
 * Associe chaque exposition à son interaction scientifique (champ `interactive` du catalogue).
 * Plusieurs interactions peuvent se suivre : `spectrum+future`.
 */
export function ExhibitInteractive({ e, onEngage }: { e: Exhibit; onEngage: () => void }) {
  const keys = e.interactive.split('+');
  if (keys.length > 1)
    return (
      <div className="ix-stack">
        {keys.map((k) => (
          <One key={k} spec={k} e={e} onEngage={onEngage} />
        ))}
      </div>
    );
  return <One spec={e.interactive} e={e} onEngage={onEngage} />;
}

function One({ spec, e, onEngage }: { spec: string; e: Exhibit; onEngage: () => void }) {
  const [kind, key] = spec.split(':');
  switch (kind) {
    case 'mechanism':
      return <Mechanism id={key} onEngage={onEngage} />;
    case 'system':
      return <SystemMap id={key} onEngage={onEngage} />;
    case 'compare':
      return <Compare id={key} onEngage={onEngage} />;
    case 'story':
      return <Story id={key} onEngage={onEngage} />;
    case 'signal':
      return <Signal onEngage={onEngage} />;
    case 'network':
      return <Network onEngage={onEngage} />;
    case 'chirp':
      return <Chirp onEngage={onEngage} />;
    case 'ring':
      return <Ring onEngage={onEngage} />;
    case 'jwst':
      return <Jwst onEngage={onEngage} />;
    case 'spectrum':
      return <Spectrum onEngage={onEngage} />;
    case 'future':
      return <Future e={e} onEngage={onEngage} />;
    default:
      return null;
  }
}
