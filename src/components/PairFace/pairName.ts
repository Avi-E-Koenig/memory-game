import type { Settings } from '../../game/deck';
import { icons } from './icons';

/** What a pair is called in the theme: "7" or "anchor". Pair ids start at 1. */
export function pairName(theme: Settings['theme'], pair: number): string {
  return theme === 'icons' ? icons[pair - 1].name : String(pair);
}
