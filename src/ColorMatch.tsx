import { useRef, useState, type RefObject } from 'react';
import { brands, type Brand } from './brands';
import { hsvToHex, inkOn, matchScore, type Hsv } from './color';
import { BrandLogo } from './BrandLogo';
import { ColorPicker } from './ColorPicker';

const ROUNDS = 5;
const BEST_KEY = 'color-match-best';
const START: Hsv = { h: 200, s: 0.35, v: 0.75 };

interface Round {
  brand: Brand;
  target: number;
}

interface Result extends Round {
  guess: string;
  score: number;
}

function drawRounds(): Round[] {
  const deck = [...brands];
  return Array.from({ length: ROUNDS }, () => {
    const [brand] = deck.splice(Math.floor(Math.random() * deck.length), 1);
    return { brand, target: Math.floor(Math.random() * brand.parts.length) };
  });
}

function verdict(score: number) {
  if (score >= 95) return 'Perfect eye. You could be their art director.';
  if (score >= 80) return 'So close that most people would not notice.';
  if (score >= 60) return 'Right family, slightly off.';
  if (score >= 35) return 'You were in the neighbourhood.';
  return 'That is a bold rebrand.';
}

function readBest() {
  try {
    const saved = localStorage.getItem(BEST_KEY);
    return saved ? Number(saved) : null;
  } catch {
    return null; // No storage, no best score.
  }
}

/** Repaints the page with a colour the player mixed. Lasts until the page is reloaded. */
function setAccent(hex: string) {
  const { style } = document.documentElement;
  style.setProperty('--accent', hex);
  style.setProperty('--on-accent', inkOn(hex));
}

const buttonClass = (tone: 'solid' | 'outline' = 'solid') =>
  `inline-flex items-center justify-center rounded-full px-6 py-3 font-medium transition-transform active:scale-[0.97] ${
    tone === 'solid' ? 'bg-accent text-on-accent' : 'bg-raised text-foreground ring-1 ring-line'
  }`;

const possessive = (name: string) => (name.endsWith('s') ? `${name}’` : `${name}’s`);

export function ColorMatch() {
  const [rounds, setRounds] = useState<Round[]>(drawRounds);
  const [results, setResults] = useState<Result[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [color, setColor] = useState<Hsv>(START);
  const [best, setBest] = useState<number | null>(readBest);
  const heading = useRef<HTMLHeadingElement>(null);

  function restart() {
    setRounds(drawRounds());
    setResults([]);
    setRevealed(false);
    setColor(START);
  }

  const finished = results.length === ROUNDS && !revealed;
  const current = rounds[revealed ? results.length - 1 : results.length];
  const guess = hsvToHex(color);
  const average = results.length ? Math.round(results.reduce((sum, r) => sum + r.score, 0) / results.length) : 0;

  function validate() {
    const score = matchScore(guess, current.brand.parts[current.target].hex);
    const next = [...results, { ...current, guess, score }];
    setResults(next);
    setRevealed(true);
    if (next.length === ROUNDS) {
      const total = Math.round(next.reduce((sum, r) => sum + r.score, 0) / ROUNDS);
      if (best === null || total > best) {
        setBest(total);
        try {
          localStorage.setItem(BEST_KEY, String(total));
        } catch {
          // Same as above.
        }
      }
    }
    heading.current?.focus();
  }

  function advance() {
    setRevealed(false);
    setColor(START);
    heading.current?.focus();
  }

  if (finished) return <Summary results={results} average={average} best={best} headingRef={heading} onRestart={restart} />;

  const part = current.brand.parts[current.target];
  const last = results.at(-1);

  return (
    <>
      <div className="mb-5 flex items-center justify-between gap-4 text-sm text-muted">
        <p>
          Logo {revealed ? results.length : results.length + 1} of {ROUNDS}
        </p>
        {best !== null && <p>Your best: {best}%</p>}
      </div>

      <h1 ref={heading} tabIndex={-1} className="mb-6 text-4xl leading-[1.12] outline-none md:text-6xl">
        {revealed && last
          ? `${last.score}% match`
          : `Mix ${possessive(current.brand.name)} colour${part.label ? `, for ${part.label}` : ''}`}
      </h1>

      {revealed && last ? (
        <div className="space-y-8">
          <p role="status" className="text-lg text-muted">
            {verdict(last.score)}
          </p>
          <div className="grid grid-cols-2 overflow-hidden rounded-3xl ring-1 ring-line">
            <Side label="Yours" hex={last.guess} round={last} color={last.guess} />
            <Side label="Original" hex={part.hex} round={last} color={part.hex} />
          </div>
          <button type="button" onClick={advance} className={buttonClass()}>
            {results.length === ROUNDS ? 'See my score' : 'Next logo'}
          </button>
        </div>
      ) : (
        <div className="grid items-stretch gap-6 md:grid-cols-2">
          <div className="grid place-items-center rounded-3xl bg-white p-5 ring-1 ring-line md:p-12">
            <BrandLogo
              brand={current.brand}
              target={current.target}
              color={guess}
              title={`${current.brand.name} logo, filled with your colour`}
            />
          </div>
          <div className="space-y-6">
            <ColorPicker value={color} onChange={setColor} />
            <button type="button" onClick={validate} className={`${buttonClass()} w-full`}>
              That’s the one
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function Side({ label, hex, round, color }: { label: string; hex: string; round: Round; color: string }) {
  return (
    <figure className="flex flex-col">
      <div className="grid flex-1 place-items-center bg-white p-6 md:p-8">
        <BrandLogo
          brand={round.brand}
          target={round.target}
          color={color}
          revealed
          title={`${round.brand.name} logo, ${label.toLowerCase()} colour ${hex}`}
        />
      </div>
      {/* The two colours touch, which makes the smallest difference visible. */}
      <div className="h-20 md:h-28" style={{ background: hex }} />
      <figcaption className="bg-surface p-4 md:px-6">
        <span className="font-medium">{label}</span> <span className="text-muted">{hex}</span>
      </figcaption>
    </figure>
  );
}

function Summary({ results, average, best, headingRef, onRestart }: {
  results: Result[];
  average: number;
  best: number | null;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onRestart: () => void;
}) {
  const [shared, setShared] = useState(false);

  async function share() {
    const text = `I matched ${average}% of famous logo colours from memory. Can you beat that?`;
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ text, url });
      else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setShared(true);
      }
    } catch {
      // The visitor closed the share sheet.
    }
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 ref={headingRef} tabIndex={-1} className="text-7xl leading-none outline-none md:text-9xl">
          {average}%
        </h1>
        <p className="mt-4 text-lg text-muted">
          {verdict(average)} {best === average ? 'A new personal best.' : `Your best is ${best}%.`}
        </p>
      </div>

      <ul className="overflow-hidden rounded-3xl border border-line">
        {results.map(({ brand, target, guess, score }) => (
          <li key={brand.name} className="grid grid-cols-[1fr_auto] items-center gap-4 border-b border-line bg-surface p-4 last:border-0 sm:grid-cols-[10rem_1fr_auto]">
            <span className="font-medium">{brand.name}</span>
            <span className="col-span-2 row-start-2 flex h-10 overflow-hidden rounded-lg sm:col-span-1 sm:col-start-2 sm:row-start-1" aria-hidden="true">
              <span className="flex-1" style={{ background: guess }} />
              <span className="flex-1" style={{ background: brand.parts[target].hex }} />
            </span>
            <span className="text-right text-2xl font-semibold">{score}%</span>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={onRestart} className={buttonClass()}>
          Play again
        </button>
        <button type="button" onClick={share} className={buttonClass('outline')}>
          {shared ? 'Copied to clipboard' : 'Share my score'}
        </button>
      </div>

      <div>
        <p className="mb-3">Like one of your colours? Repaint the page with it.</p>
        <div className="flex flex-wrap gap-3">
          {results.map(({ brand, guess }) => (
            <button
              key={brand.name}
              type="button"
              onClick={() => setAccent(guess)}
              aria-label={`Use your ${brand.name} colour, ${guess}, on the page`}
              className="size-12 rounded-full border-2 border-line transition-transform hover:scale-110"
              style={{ background: guess }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
