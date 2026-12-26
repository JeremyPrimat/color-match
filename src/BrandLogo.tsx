import type { Brand } from './brands';

/** Draws a logo with one part in `color`; the other parts are greyed out unless `revealed`. */
export function BrandLogo({ brand, target, color, revealed, title }: {
  brand: Brand;
  target: number;
  color: string;
  revealed?: boolean;
  title: string;
}) {
  return (
    <svg viewBox="0 0 24 24" role="img" aria-label={title} className="mx-auto w-full max-w-24 md:max-w-44">
      {brand.parts.map((part, i) => (
        <path key={part.path} d={part.path} fill={i === target ? color : revealed ? part.hex : '#D8D5E3'} />
      ))}
      {brand.overlay && <path d={brand.overlay.path} fill={brand.overlay.hex} />}
    </svg>
  );
}
