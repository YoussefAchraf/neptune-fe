#!/usr/bin/env node
/**
 * Locale parity (task 018): every namespace exists in en and fr with the same key set, no string empty in one locale only, and the
 * same {{placeholders}} per key. Plural forms are compared by base key (French and English both use _one/_other).
 * Run by `npm run verify`.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = 'src/shared/i18n/locales';
const locales = readdirSync(root).sort();
const problems = [];

function flatten(value, prefix, out) {
  for (const [key, child] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (child !== null && typeof child === 'object') flatten(child, path, out);
    else out.set(path, child);
  }
  return out;
}

const placeholders = (text) => [...String(text).matchAll(/\{\{\s*([\w.]+)[^}]*\}\}/g)].map((m) => m[1]).sort().join(',');

const tables = new Map();
for (const locale of locales) {
  for (const file of readdirSync(join(root, locale)).filter((name) => name.endsWith('.json'))) {
    tables.set(`${locale}/${file}`, flatten(JSON.parse(readFileSync(join(root, locale, file), 'utf8')), '', new Map()));
  }
}

const namespaces = new Set([...tables.keys()].map((key) => key.split('/')[1]));
for (const ns of namespaces) {
  const [base, ...others] = locales.map((locale) => [locale, tables.get(`${locale}/${ns}`)]);
  for (const [locale, table] of [base, ...others]) if (!table) problems.push(`${locale}/${ns}: missing file`);
  if (!base[1]) continue;
  for (const [locale, table] of others) {
    if (!table) continue;
    for (const key of base[1].keys()) if (!table.has(key)) problems.push(`${locale}/${ns}: missing "${key}" (present in ${base[0]})`);
    for (const key of table.keys()) if (!base[1].has(key)) problems.push(`${base[0]}/${ns}: missing "${key}" (present in ${locale})`);
    for (const [key, text] of table) {
      if (base[1].has(key) && placeholders(text) !== placeholders(base[1].get(key))) problems.push(`${ns}: "${key}" placeholders differ between ${base[0]} and ${locale}`);
    }
  }
  // An empty string is allowed only when it is empty in every locale (an intentional blank label).
  for (const [locale, table] of others) {
    for (const [key, text] of table ?? []) {
      const other = base[1].get(key);
      if (typeof text === 'string' && typeof other === 'string' && (text.trim() === '') !== (other.trim() === '')) problems.push(`${locale}/${ns}: "${key}" is empty in one locale only`);
    }
  }
}

if (problems.length) {
  console.error(`Locale check failed (${problems.length}):\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`Locale check passed: ${namespaces.size} namespaces x ${locales.join(', ')}.`);
