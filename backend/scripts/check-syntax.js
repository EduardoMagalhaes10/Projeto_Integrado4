// Verifica a sintaxe de todos os arquivos .js de src/ usando "node --check".
// Escrito em Node (e não em shell) para funcionar igual no Windows, Linux e macOS.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

function listarJs(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entrada) => {
    const caminho = path.join(dir, entrada.name);
    if (entrada.isDirectory()) return listarJs(caminho);
    return entrada.name.endsWith('.js') ? [caminho] : [];
  });
}

const raiz = path.join(__dirname, '..');
const arquivos = listarJs(path.join(raiz, 'src'));
let falhas = 0;

for (const arquivo of arquivos) {
  const r = spawnSync(process.execPath, ['--check', arquivo], { encoding: 'utf8' });
  if (r.status !== 0) {
    falhas += 1;
    console.error(`ERRO de sintaxe em ${path.relative(raiz, arquivo)}\n${r.stderr}`);
  }
}

if (falhas > 0) {
  console.error(`${falhas} arquivo(s) com erro de sintaxe.`);
  process.exit(1);
}
console.log(`Sintaxe OK em ${arquivos.length} arquivos.`);
