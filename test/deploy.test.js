// Ustawienia hostingu na Render – proste sprawdzenia tekstowe, bez biblioteki YAML
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (name) => fs.readFileSync(new URL(name, root), 'utf8');

test('render.yaml opisuje jedną darmową usługę web startującą node server.js', () => {
  const yaml = read('render.yaml');
  assert.equal((yaml.match(/^\s*-\s*type:\s*web\s*$/gm) || []).length, 1, 'jedna usługa web');
  assert.match(yaml, /^\s*runtime:\s*node\s*$/m);
  assert.match(yaml, /^\s*plan:\s*free\s*$/m);
  assert.match(yaml, /^\s*startCommand:\s*node server\.js\s*$/m);
  assert.match(yaml, /^\s*healthCheckPath:\s*\/\s*$/m);
  assert.match(yaml, /key:\s*NODE_VERSION\s*\n\s*value:\s*"?20"?\s*$/m);
});

test('package.json nie ma zależności i wymaga Node >=20', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.dependencies, undefined);
  assert.equal(pkg.devDependencies, undefined);
  assert.equal(pkg.engines?.node, '>=20');
  assert.equal(pkg.scripts?.start, 'node server.js');
});
