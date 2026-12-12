// Enforces the module and layer rules of .agents/rules/architecture.md on every import in src/.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const src = resolve(import.meta.dirname, '../src');

type Place =
  | { kind: 'shared'; layer: 'domain' | 'infra' }
  | { kind: 'module'; module: string; layer: 'domain' | 'app' | 'infra' | 'facade' }
  | { kind: 'root' };

type Import = { file: string; from: Place; specifier: string; target: Place | null };

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return entry.name === 'generated' ? [] : sourceFiles(path);
    return entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts') ? [path] : [];
  });
}

function placeOf(file: string): Place {
  const parts = relative(src, file).split('/');
  if (parts[0] === 'shared')
    return { kind: 'shared', layer: parts[1] === 'domain' ? 'domain' : 'infra' };
  if (parts[0] === 'modules' && parts[1]) {
    const layer = parts[2];
    return {
      kind: 'module',
      module: parts[1],
      layer: layer === 'domain' || layer === 'app' || layer === 'infra' ? layer : 'facade',
    };
  }
  return { kind: 'root' };
}

function importsOf(file: string): Import[] {
  const code = readFileSync(file, 'utf8');
  const specifiers = [...code.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)].map(
    (match) => match[1] ?? '',
  );

  return specifiers.map((specifier) => ({
    file: relative(src, file),
    from: placeOf(file),
    specifier,
    target: specifier.startsWith('.') ? placeOf(resolve(dirname(file), specifier)) : null,
  }));
}

const imports = sourceFiles(src).flatMap(importsOf);
const describeImport = (i: Import) => `${i.file} → ${i.specifier}`;

describe('architecture', () => {
  it('finds the source files', () => {
    expect(imports.length).toBeGreaterThan(20);
  });

  it('shared never uses a module', () => {
    const violations = imports.filter(
      (i) => i.from.kind === 'shared' && i.target?.kind === 'module',
    );
    expect(violations.map(describeImport)).toEqual([]);
  });

  it('domain code is plain TypeScript: no packages, only shared/domain and module domains', () => {
    const violations = imports.filter((i) => {
      const inDomain = i.from.kind !== 'root' && i.from.layer === 'domain';
      if (!inDomain) return false;
      if (!i.target) return true;
      return i.target.kind === 'root' || i.target.layer !== 'domain';
    });
    expect(violations.map(describeImport)).toEqual([]);
  });

  it('use cases use only domains and their own app: no infra, framework or other app', () => {
    const violations = imports.filter((i) => {
      if (i.from.kind !== 'module' || i.from.layer !== 'app') return false;
      if (!i.target) return true;
      if (i.target.kind === 'root') return true;
      if (i.target.layer === 'domain') return false;
      return !(
        i.target.kind === 'module' &&
        i.target.module === i.from.module &&
        i.target.layer === 'app'
      );
    });
    expect(violations.map(describeImport)).toEqual([]);
  });

  it("a module's infra is private: only that module reaches it", () => {
    const violations = imports.filter(
      (i) =>
        i.target?.kind === 'module' &&
        i.target.layer === 'infra' &&
        !(i.from.kind === 'module' && i.from.module === i.target.module),
    );
    expect(violations.map(describeImport)).toEqual([]);
  });
});
