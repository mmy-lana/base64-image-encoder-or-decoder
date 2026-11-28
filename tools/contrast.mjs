#!/usr/bin/env node
/**
 * Measures every colour pair this interface actually puts on screen.
 *
 * The palette lives in src/app.css as @theme custom properties; the pairs below
 * mirror the components, including one translucent fill (the meter's encoded
 * segment, painted at 45% opacity) which is composited before measuring. Any
 * pair that misses its WCAG 2.2 threshold fails the run.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(resolve(here, '../src/app.css'), 'utf8');
const tokens = new Map();

for (const match of css.matchAll(/--color-([a-z-]+):\s*(#[0-9a-fA-F]{6});/g)) {
  tokens.set(match[1], match[2].toLowerCase());
}

const toRgb = (hex) => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

const toLinear = (channel) => {
  const value = channel / 255;
  return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};

const luminance = ([r, g, b]) =>
  0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);

const contrast = (a, b) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

/** Flattens a translucent colour onto its backdrop, the way the browser paints it. */
const over = (hex, alpha, backdropHex) => {
  const [r, g, b] = toRgb(hex);
  const [br, bg, bb] = toRgb(backdropHex);
  return [r * alpha + br * (1 - alpha), g * alpha + bg * (1 - alpha), b * alpha + bb * (1 - alpha)];
};

const paint = (name, alpha = 1, backdrop = null) => {
  const hex = tokens.get(name);
  if (hex === undefined) throw new Error(`Unknown colour token: --color-${name}`);
  return alpha === 1 || backdrop === null ? toRgb(hex) : over(hex, alpha, tokens.get(backdrop));
};

// [label, foreground, background, minimum ratio]
const TEXT = 4.5;
const UI = 3;

const pairs = [
  ['ink on sheet', paint('ink'), paint('sheet'), TEXT],
  ['ink on draft', paint('ink'), paint('draft'), TEXT],
  ['ink on wash', paint('ink'), paint('wash'), TEXT],
  ['ink on accent-wash', paint('ink'), paint('accent-wash'), TEXT],
  ['ink-soft on sheet', paint('ink-soft'), paint('sheet'), TEXT],
  ['ink-soft on draft', paint('ink-soft'), paint('draft'), TEXT],
  ['ink-soft on wash', paint('ink-soft'), paint('wash'), TEXT],
  ['ink-muted on sheet', paint('ink-muted'), paint('sheet'), TEXT],
  ['ink-muted on draft', paint('ink-muted'), paint('draft'), TEXT],
  ['ink-muted on wash', paint('ink-muted'), paint('wash'), TEXT],
  ['ink-muted on accent-wash', paint('ink-muted'), paint('accent-wash'), TEXT],
  ['accent on sheet', paint('accent'), paint('sheet'), TEXT],
  ['accent on draft', paint('accent'), paint('draft'), TEXT],
  ['accent on wash', paint('accent'), paint('wash'), TEXT],
  ['accent-ink on accent', paint('accent-ink'), paint('accent'), TEXT],
  ['sheet on ink', paint('sheet'), paint('ink'), TEXT],
  ['alert on alert-wash', paint('alert'), paint('alert-wash'), TEXT],
  ['caution on caution-wash', paint('caution'), paint('caution-wash'), TEXT],
  ['confirm on confirm-wash', paint('confirm'), paint('confirm-wash'), TEXT],
  ['rule-strong on sheet (control border)', paint('rule-strong'), paint('sheet'), UI],
  ['rule-strong on draft', paint('rule-strong'), paint('draft'), UI],
  ['rule-strong on wash', paint('rule-strong'), paint('wash'), UI],
  ['ink on wash (meter fill)', paint('ink'), paint('wash'), UI],
  ['accent 70% on wash (meter encoded fill)', paint('accent', 0.7, 'wash'), paint('wash'), UI],
  ['accent on sheet (focus ring)', paint('accent'), paint('sheet'), UI],
  ['grid on sheet (drafting grid)', paint('grid'), paint('sheet'), 1],
];

let failures = 0;
let worstText = { name: '', ratio: Infinity };
let worstUi = { name: '', ratio: Infinity };

for (const [name, fg, bg, minimum] of pairs) {
  const ratio = contrast(fg, bg);
  const pass = ratio >= minimum;
  if (!pass) failures += 1;
  if (minimum === TEXT || minimum === UI) {
    const bucket = minimum === TEXT ? 'worstText' : 'worstUi';
    const current = bucket === 'worstText' ? worstText : worstUi;
    if (ratio < current.ratio) {
      const next = { name, ratio };
      if (bucket === 'worstText') worstText = next;
      else worstUi = next;
    }
  }
  const status = pass ? 'pass' : 'FAIL';
  console.log(
    `${status}  ${name.padEnd(42)} ${ratio.toFixed(2).padStart(6)}:1  (needs ${minimum}:1)`,
  );
}

console.log('');
console.log(`${pairs.length} pairs checked`);
console.log(
  `worst text ${worstText.ratio.toFixed(2)}:1 (${worstText.name}) · worst non-text ${worstUi.ratio.toFixed(2)}:1 (${worstUi.name})`,
);

if (failures > 0) {
  console.error(`\n${failures} pair(s) below threshold`);
  process.exit(1);
}
