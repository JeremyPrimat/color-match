import { useRef } from 'react';
import { hsvToHex, type Hsv } from './color';

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Saturation/brightness square plus a hue slider. It shows no colour code, on purpose. */
export function ColorPicker({ value, onChange }: { value: Hsv; onChange: (value: Hsv) => void }) {
  const square = useRef<HTMLDivElement>(null);
  const hue = hsvToHex({ h: value.h, s: 1, v: 1 });

  function pick(event: React.PointerEvent) {
    const box = square.current!.getBoundingClientRect();
    onChange({
      ...value,
      s: clamp((event.clientX - box.left) / box.width),
      v: 1 - clamp((event.clientY - box.top) / box.height),
    });
  }

  function onKeyDown(event: React.KeyboardEvent) {
    const step = event.shiftKey ? 0.1 : 0.01;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    onChange({ ...value, s: clamp(value.s + move[0]), v: clamp(value.v + move[1]) });
  }

  const s = Math.round(value.s * 100);
  const v = Math.round(value.v * 100);

  return (
    <div className="space-y-5">
      <div
        ref={square}
        role="slider"
        tabIndex={0}
        aria-label="Saturation and brightness. Use the arrow keys, with Shift for bigger steps."
        aria-valuenow={s}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuetext={`Saturation ${s}%, brightness ${v}%`}
        onKeyDown={onKeyDown}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          pick(event);
        }}
        onPointerMove={(event) => event.currentTarget.hasPointerCapture(event.pointerId) && pick(event)}
        className="relative h-52 cursor-crosshair touch-none rounded-2xl md:h-72"
        style={{
          background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent), ${hue}`,
        }}
      >
        <span
          className="pointer-events-none absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_1.5px_rgba(0,0,0,0.5)]"
          style={{ left: `${value.s * 100}%`, top: `${(1 - value.v) * 100}%`, background: hsvToHex(value) }}
        />
      </div>
      <input
        type="range"
        aria-label="Hue"
        min={0}
        max={359}
        value={value.h}
        onChange={(event) => onChange({ ...value, h: Number(event.target.value) })}
        className="hue-slider"
        style={{ '--thumb': hue } as React.CSSProperties}
      />
    </div>
  );
}
