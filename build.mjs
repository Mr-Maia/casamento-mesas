// Gera public/ a partir de src/: as páginas (convidados, fornecedores, contagem) e a app (shell).
// Uso: node build.mjs && firebase deploy
import fs from 'node:fs';

fs.mkdirSync('public', { recursive: true });
fs.copyFileSync('src/app.html', 'public/convidados.html');
fs.copyFileSync('src/fornecedores.html', 'public/fornecedores.html');
fs.copyFileSync('src/countdown.html', 'public/countdown.html');

// A app: / tem a porta de entrada (conta Google ou convidado); /ver entra sozinho como convidado (é o link que se partilha).
// Quem edita ou não decide-se pela sessão (public/auth.js + firestore.rules), não pelo endereço.
const shell = fs.readFileSync('src/shell.html', 'utf8');
for (const t of ['/*__GUEST__*/false', '/*__MANIFEST__*/']) if (!shell.includes(t)) throw new Error(`src/shell.html perdeu o marcador ${t}`);
const appPage = (guest) => shell
  .replace('/*__GUEST__*/false', String(guest))
  .replace('/*__MANIFEST__*/', guest ? '/manifest-ver.webmanifest' : '/manifest.webmanifest');
fs.writeFileSync('public/index.html', appPage(false));
fs.writeFileSync('public/ver.html', appPage(true));

// páginas antigas de edição (já não existem)
for (const f of ['public/convidados/editor.html', 'public/fornecedores/editor.html', 'public/editor.html', 'public/admin.html']) fs.rmSync(f, { force: true });
for (const d of ['public/convidados', 'public/fornecedores']) { try { fs.rmdirSync(d); } catch {} }
console.log('Páginas geradas: index, ver, convidados, fornecedores, countdown');
