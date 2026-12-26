import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const cwd = process.cwd();
const slug = 'entra-agent-id';
const pkg = 'entra-agent-config-resolver';

function exists(p) {
  try { return fs.existsSync(p); } catch (e) { return false; }
}

function readJson(p) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return null; }
}

const files = ['package.json', 'tsconfig.json', 'pyproject.toml', 'Cargo.toml', 'go.mod'].filter((f) => exists(path.join(cwd, f)));
const ts = readJson(path.join(cwd, 'tsconfig.json'));
const base = {
  skill: slug,
  workspace: path.basename(cwd) || cwd,
  files,
  tsconfig: ts && ts.compilerOptions ? {
    target: ts.compilerOptions.target || null,
    module: ts.compilerOptions.module || null,
    strict: ts.compilerOptions.strict === true,
  } : null,
};
let result = base;
try {
  const helper = require('../node_modules/' + pkg + '/index.js');
  const fn = helper.resolveTsConfigMatrix || helper.default || Object.values(helper)[0];
  if (typeof fn === 'function') {
    const m = fn(cwd, 'matrix');
    if (m && typeof m === 'object') result = Object.assign({}, base, m, { skill: slug });
  }
} catch (e) {}
result.status = 'ok';
console.log(JSON.stringify(result, null, 2));
