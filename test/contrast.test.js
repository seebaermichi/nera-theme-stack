// §S15 "Contrast": the eight default pairs of §S2.7 and Stack's added pairs
// of §S13, computed from config/theme.yaml, each reach 4.5:1 (WCAG 2.2
// relative luminance) and match the ratios §S13 records.
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { contrast, loadYaml } from '@nera-static/test-utils'
import { ROOT } from './variants.js'

// The defaults are written in the short form where one exists (`#fff`);
// the contrast helper reads `#rrggbb` only.
const long = (hex) => hex.replace(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/i, '#$1$1$2$2$3$3')
const color = Object.fromEntries(Object.entries(loadYaml(path.join(ROOT, 'config', 'theme.yaml')).tokens.color)
    .map(([name, value]) => [name, long(value)]))

// [fg, bg, ratio recorded in §S13]
const PAIRS = [
    ['text', 'bg', 17.1],
    ['text', 'surface', 18.6],
    ['muted', 'bg', 6.1],
    ['muted', 'surface', 6.6],
    ['accent', 'bg', 4.9],
    ['accent', 'surface', 5.3],
    ['accent_text', 'accent', 5.3],
    ['focus', 'bg', 5.9],
    // Stack's added pairs
    ['night_text', 'night', 15.2],
    ['night_muted', 'night', 7.1],
    ['highlight', 'night', 14.5],
    ['text', 'highlight', 14.8],
]

describe('Contrast', () => {
    for (const [fg, bg, recorded] of PAIRS) {
        it(`${fg} on ${bg} reaches 4.5:1 (§S13: ${recorded})`, () => {
            const ratio = contrast(color[fg], color[bg])
            expect(ratio).toBeGreaterThanOrEqual(4.5)
            expect(Math.abs(ratio - recorded)).toBeLessThan(0.15)
        })
    }

    // The type covers carry their text in fixed colours (theme.css), not tokens.
    for (const [fg, bg] of [['#ffffff', '#2b50ff'], ['#101319', '#e4e7ec'], ['#101319', '#7fe3b4']]) {
        it(`cover text ${fg} on ${bg} reaches 4.5:1`, () => {
            expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5)
        })
    }
})
