/** Regel 1.3 / CLAUDE.md regel 2: geen losse kleurcodes buiten palette.ts. */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.(ts|tsx)$/.test(f) && !/\.test\.ts$/.test(f) ? [p] : [];
  });
}

describe('kleuren', () => {
  it('kleurcodes (#RRGGBB) staan alleen in palette.ts', () => {
    const src = join(import.meta.dirname, '..');
    const offenders = files(src)
      .filter((f) => !f.endsWith('palette.ts'))
      .filter((f) => /#[0-9a-fA-F]{6}\b/.test(readFileSync(f, 'utf8')));
    expect(offenders).toEqual([]);
  });
});
