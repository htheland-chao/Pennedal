/** Fælles hjælpere til levende billeder (hukommelsesskårene, startmenuen og introen): alt flyttes i hele pixel. */
import { hash } from './lerred';

export type Lag = Record<string, CanvasImageSource>;
type G = CanvasRenderingContext2D;

/** Hvor langt er vi fra `fra` til `til`? 0 før, 1 efter. */
export const forloeb = (t: number, fra: number, til: number) => Math.min(1, Math.max(0, (t - fra) / (til - fra)));
export const bloed = (v: number) => v * v * (3 - 2 * v);
export const tegnLag = (g: G, billede: CanvasImageSource, dx = 0, dy = 0, synlig = 1) => {
  if (synlig <= 0) return;
  g.globalAlpha = synlig;
  g.drawImage(billede, Math.round(dx), Math.round(dy));
  g.globalAlpha = 1;
};
/** Tegner kun inden for et felt eller en form. */
export function klip(g: G, form: readonly (readonly [number, number])[], tegn: () => void) {
  g.save();
  g.beginPath();
  form.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.clip();
  tegn();
  g.restore();
}
export const kasse = (x: number, y: number, b: number, h: number) => [[x, y], [x + b, y], [x + b, y + h], [x, y + h]] as const;

/** Støv, der svæver langsomt i lyset. */
export function stoev(g: G, t: number, x0: number, y0: number, b: number, h: number, antal: number) {
  for (let i = 0; i < antal; i++) {
    const fart = 1.5 + hash(i, 3) * 2.5;
    const x = x0 + ((((hash(i, 1) * b + t * fart) % b) + b) % b);
    const y = y0 + ((((hash(i, 2) * h - t * fart * 0.6) % h) + h) % h);
    g.globalAlpha = 0.25 + 0.45 * Math.abs(Math.sin(t * 0.7 + i));
    g.fillStyle = '#ffe9a8';
    g.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  g.globalAlpha = 1;
}
