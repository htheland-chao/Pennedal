import type { Avatar } from '../data/gem';
import { lerred, tegnkortTilLerred } from '../game/pixel/lerred';
import { avatarPixel } from '../game/pixel/sprites';

/**
 * Avataren i den samme pixelgrafik som i spillet, set forfra, som billede til menuerne og avatardesigneren.
 * Returnerer null uden canvas (fx i enhedstests).
 */
export function avatarPixelUri(a: Avatar): string | null {
  try {
    const c = lerred(22, 26);
    const g = c.getContext('2d')!;
    g.drawImage(tegnkortTilLerred(avatarPixel(a, 'ned', 0)), 3, 2);
    return c.toDataURL('image/png');
  } catch {
    return null;
  }
}
