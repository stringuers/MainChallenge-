import type { Exhibit } from '../data';
import { Chirp } from './Chirp';
import { Compare } from './Compare';
import { Future } from './Future';
import { Jwst } from './Jwst';
import { Mechanism } from './Mechanism';
import { Network } from './Network';
import { Ring } from './Ring';
import { Signal } from './Signal';
import { Story } from './Story';
import { SystemMap } from './SystemMap';

/** Associe chaque exposition à son interaction scientifique (champ `interactive` du catalogue). */
export function ExhibitInteractive({ e, onEngage }: { e: Exhibit; onEngage: () => void }) {
  const [kind, key] = e.interactive.split(':');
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
    case 'future':
      return <Future e={e} onEngage={onEngage} />;
    default:
      return null;
  }
}
