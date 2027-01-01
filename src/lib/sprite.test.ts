import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { sizes } from './sprite.ts';

test('sizes match the drawings', () => {
  const svg = readFileSync(new URL('../assets/pictures.svg', import.meta.url), 'utf8');
  const drawn = [...svg.matchAll(/<symbol [^>]*id="pic-([^"]+)" viewBox="\S+ \S+ (\d+) (\d+)"/g)].map((m) => [m[1], [+m[2], +m[3]]]);
  assert.deepEqual(Object.fromEntries(drawn), sizes);
});
