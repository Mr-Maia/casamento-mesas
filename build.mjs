// Gera a versão só de leitura e a de edição (/editor) de cada página a partir de src/*.html.
// Uso: node build.mjs && firebase deploy
import fs from 'node:fs';

const TOKEN = '/*__ADMIN__*/null';
const { path } = JSON.parse(fs.readFileSync('admin.config.json', 'utf8'));

// src -> [página só de leitura, página de edição]
const pages = {
  'src/app.html': ['public/convidados.html', 'public/convidados/editor.html'],
  'src/fornecedores.html': ['public/fornecedores.html', 'public/fornecedores/editor.html'],
};
for (const [from, [read, edit]] of Object.entries(pages)) {
  const src = fs.readFileSync(from, 'utf8');
  if (!src.includes(TOKEN)) throw new Error(`${from} perdeu o marcador ${TOKEN}`);
  fs.mkdirSync(edit.slice(0, edit.lastIndexOf('/')), { recursive: true });
  fs.writeFileSync(read, src.replace(TOKEN, 'null'));
  fs.writeFileSync(edit, src.replace(TOKEN, JSON.stringify({ path })));
}
fs.copyFileSync('src/countdown.html', 'public/countdown.html');

// A app: / abre em modo de edição (carrega as páginas /…/editor); /ver é a versão de leitura, para partilhar.
const shell = fs.readFileSync('src/shell.html', 'utf8');
for (const t of ['/*__EDIT__*/false', '/*__MANIFEST__*/']) if (!shell.includes(t)) throw new Error(`src/shell.html perdeu o marcador ${t}`);
const appPage = (edit) => shell
  .replace('/*__EDIT__*/false', String(edit))
  .replace('/*__MANIFEST__*/', edit ? '/manifest.webmanifest' : '/manifest-ver.webmanifest');
fs.writeFileSync('public/index.html', appPage(true));
fs.writeFileSync('public/ver.html', appPage(false));
console.log('Páginas geradas: ' + Object.values(pages).flat().concat('public/countdown.html', 'public/index.html', 'public/ver.html').join(', '));
