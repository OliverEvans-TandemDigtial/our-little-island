// Reads the code without running it and fails on the mistakes that leave a button dead. Takes a few seconds. See README.md
const fs = require('fs'), path = require('path'), acorn = require('acorn'), walk = require('acorn-walk'), { Linter } = require('eslint'), globals = require('globals');
const ROOT = process.env.SITE ? path.resolve(process.env.SITE) : path.join(__dirname, '..'), FILES = ['game.js', 'home.js', 'voice.js', 'gift.js', 'i18n.js', 'i18n-it.js'].filter(f => fs.existsSync(path.join(ROOT, f)));
const src = Object.fromEntries(FILES.map(f => [f, fs.readFileSync(path.join(ROOT, f), 'utf8')])), html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const bad = []; const say = (f, line, m) => bad.push(`${f}:${line}  ${m}`);
const BUILTIN = new Set([...Object.keys(globals.browser), ...Object.keys(globals.es2021), 'event', 'this', 'document']);

// names the files put on the page for each other (window.x = ..., or Object.assign(window, { x }))
const shared = new Set(); const everything = Object.values(src).join('\n') + html;
for (const m of everything.matchAll(/window\.([A-Za-z_$][\w$]*)\s*=[^=]/g)) shared.add(m[1]);
for (const f of FILES) if (/function \(G\)/.test(src[f])) for (const m of src[f].matchAll(/\bG\.([A-Za-z_$][\w$]*)\s*=[^=]/g)) shared.add(m[1]);
const ast = {}; for (const f of FILES) ast[f] = acorn.parse(src[f], { ecmaVersion: 2024, locations: true });
for (const f of FILES) walk.simple(ast[f], { CallExpression(n) { const c = n.callee; if (c.type === 'MemberExpression' && c.object.name === 'Object' && c.property.name === 'assign' && n.arguments[0]?.name === 'window') for (const o of n.arguments.slice(1)) for (const p of o.properties || []) if (p.key) shared.add(p.key.name || p.key.value); } });

// 1. a name that does not exist anywhere: the code stops there the moment it runs
for (const f of FILES) for (const m of new Linter().verify(src[f], [{ languageOptions: { ecmaVersion: 2024, sourceType: 'script', globals: { ...globals.browser, ...Object.fromEntries([...shared].map(s => [s, 'readonly'])) } }, linterOptions: { reportUnusedDisableDirectives: 'off' }, rules: { 'no-undef': 'error', 'no-const-assign': 'error', 'no-dupe-keys': 'error' } }], { filename: f }))
  say(f, m.line, m.message);

// 2. onclick="something()" written into a page runs OUTSIDE game.js, so it only finds names shared through window
for (const [f, s] of [...Object.entries(src), ['index.html', html]]) for (const m of s.matchAll(/\son(?:click|input|change|submit|pointerdown|pointerup|keydown)="([^"]*)"/g)) {
  const line = s.slice(0, m.index).split('\n').length, code = m[1].replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, 'x').replace(/'[^']*'/g, "''");
  for (const c of code.matchAll(/(^|[^\w$.])([A-Za-z_$][\w$]*)\s*\(/g)) if (!shared.has(c[2]) && !BUILTIN.has(c[2]) && !/^(if|for|while|return|function)$/.test(c[2])) say(f, line, `a button calls ${c[2]}(), which the page cannot see. Add: window.${c[2]} = (...a) => ${c[2]}(...a);`);
}

// 3. a button is wired to a function that is replaced further down, so it keeps running the old one
for (const f of FILES) {
  const fns = new Set(), last = {}; walk.full(ast[f], n => { if (n.type === 'FunctionDeclaration') fns.add(n.id.name); if (n.type === 'AssignmentExpression' && n.left.type === 'Identifier') last[n.left.name] = Math.max(last[n.left.name] || 0, n.start); });
  const late = (v, n) => v && v.type === 'Identifier' && fns.has(v.name) && last[v.name] > n.start && say(f, n.loc.start.line, `${v.name} is replaced later in the file, so this keeps the old one. Write: () => ${v.name}()`);
  walk.ancestor(ast[f], {
    AssignmentExpression(n, a) { if (!a.slice(0, -1).some(x => /Function/.test(x.type)) && n.left.type === 'MemberExpression' && (/^on[a-z]+$/.test(n.left.property.name || '') || n.left.object.name === 'window')) late(n.right, n); },
    CallExpression(n, a) { if (a.slice(0, -1).some(x => /Function/.test(x.type))) return; const c = n.callee; if ((c.name || c.property?.name) === 'addEventListener') late(n.arguments[1], n); if (c.type === 'MemberExpression' && c.object.name === 'Object' && c.property.name === 'assign' && n.arguments[0]?.name === 'window') for (const o of n.arguments.slice(1)) for (const p of o.properties || []) late(p.value, p); },
  });
}

// 4. a button is given an id, but no code ever looks for that id
for (const [f, s] of [...Object.entries(src), ['index.html', html]]) for (const m of s.matchAll(/<button\b((?:[^>"]|"[^"]*")*)>/g)) {
  const id = /\sid="([\w-]+)"/.exec(m[1]); if (!id || /onclick=/.test(m[1])) continue; const i = id[1];
  if (!new RegExp(`['"\`#. ]#?${i}['"\`\\s,:.)\\]]|\\b${i}\\.(onclick|addEventListener)`).test(everything.replace(new RegExp(`id="${i}"`, 'g'), ''))) say(f, s.slice(0, m.index).split('\n').length, `the button #${i} is never used by any code`);
}

// 5. phones keep a copy of the site. A listed file that is missing stops that copy, and mixed versions leave people on the old game
const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'), V = /const VERSION = '([^']+)'/.exec(sw)[1], list = JSON.parse(/const FILES = (\[[^\]]*\])/.exec(sw)[1]);
for (const u of list) { const [f, q] = u.split('?v='); if (f !== './' && !fs.existsSync(path.join(ROOT, decodeURIComponent(f)))) say('sw.js', 3, `${f} is on the list but does not exist`); if (q && q !== V) say('sw.js', 3, `${f} has version ${q}, not ${V}`); }
for (const m of html.matchAll(/src="([\w./-]+)\?v=([^"]+)"/g)) if (m[2] !== V) say('index.html', html.slice(0, m.index).split('\n').length, `${m[1]} has version ${m[2]}, but sw.js says ${V}`);

if (bad.length) { console.log(bad.join('\n')); console.log(`\n${bad.length} faults found in the code.`); process.exit(1); }
console.log(`Code check passed (${FILES.length} files).`);
