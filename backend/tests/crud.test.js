// Testes do CRUD da API (POST, PUT, PATCH e DELETE) e da documentação.
// Usam um banco SQLite temporário, populado pelo seed.
const test = require('node:test');
const assert = require('node:assert/strict');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agrigest-crud-'));
process.env.DATABASE_FILE = path.join(tmpDir, 'test.db');
process.env.JWT_SECRET = 'segredo_apenas_para_testes';

require('../src/db/seed');
const app = require('../src/app');

let server;
let base;
let token;
const ids = {};

const headers = () => ({ Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' });
const chamar = (metodo, rota, corpo) =>
  fetch(`${base}${rota}`, { method: metodo, headers: headers(), body: corpo ? JSON.stringify(corpo) : undefined });

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = `http://127.0.0.1:${server.address().port}`;
  const res = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@agrigest.com', senha: 'agrigest123' }),
  });
  token = (await res.json()).token;
});

test.after(() => {
  server.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

// ---------- Agricultores ----------
test('POST /api/agricultores cria um agricultor (201)', async () => {
  const res = await chamar('POST', '/api/agricultores', {
    nome: 'Raimunda Sousa', cpf: '111.222.333-44', telefone: '(88) 99999-0000', cidade: 'Itapipoca',
  });
  assert.equal(res.status, 201);
  const dados = await res.json();
  assert.equal(dados.nome, 'Raimunda Sousa');
  ids.agricultor = dados.id;
});

test('POST /api/agricultores sem campos obrigatórios retorna 400', async () => {
  const res = await chamar('POST', '/api/agricultores', { nome: 'Sem CPF' });
  assert.equal(res.status, 400);
});

test('POST /api/agricultores com CPF repetido retorna 409', async () => {
  const res = await chamar('POST', '/api/agricultores', {
    nome: 'Outra Pessoa', cpf: '111.222.333-44', telefone: '1',
  });
  assert.equal(res.status, 409);
});

test('PUT /api/agricultores/:id atualiza só os campos enviados', async () => {
  const res = await chamar('PUT', `/api/agricultores/${ids.agricultor}`, { telefone: '(88) 98888-7777' });
  assert.equal(res.status, 200);
  const dados = await res.json();
  assert.equal(dados.telefone, '(88) 98888-7777');
  assert.equal(dados.nome, 'Raimunda Sousa');
});

test('PATCH /api/agricultores/:id/status alterna ativo e inativo', async () => {
  const res = await chamar('PATCH', `/api/agricultores/${ids.agricultor}/status`);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).ativo, false);
  const volta = await chamar('PATCH', `/api/agricultores/${ids.agricultor}/status`);
  assert.equal((await volta.json()).ativo, true);
});

// ---------- Produtos ----------
test('POST /api/produtos cria um produto (201)', async () => {
  const res = await chamar('POST', '/api/produtos', {
    nome: 'Banana prata', categoria: 'Frutas', tipoVenda: 'kg', precoUnitario: 6.5, estoque: 40, agricultorId: ids.agricultor,
  });
  assert.equal(res.status, 201);
  const dados = await res.json();
  assert.equal(dados.stockStatus, 'ok');
  ids.produto = dados.id;
});

test('POST /api/produtos com agricultor inexistente retorna 400', async () => {
  const res = await chamar('POST', '/api/produtos', {
    nome: 'X', categoria: 'Y', tipoVenda: 'kg', precoUnitario: 1, agricultorId: 99999,
  });
  assert.equal(res.status, 400);
});

test('PUT /api/produtos/:id atualiza o preço', async () => {
  const res = await chamar('PUT', `/api/produtos/${ids.produto}`, { precoUnitario: 7 });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).precoUnitario, 7);
});

test('GET /api/produtos?busca= filtra pelo nome', async () => {
  const res = await chamar('GET', '/api/produtos?busca=Banana');
  assert.equal(res.status, 200);
  const dados = await res.json();
  assert.ok(dados.total >= 1);
  assert.ok(dados.dados.every((p) => p.nome.includes('Banana') || p.categoria.includes('Banana')));
});

// ---------- Vendas ----------
test('POST /api/vendas registra a venda e baixa o estoque', async () => {
  const res = await chamar('POST', '/api/vendas', {
    produtoId: ids.produto, quantidade: 3, clienteNome: 'João Pereira', formaPagamento: 'Pix',
  });
  assert.equal(res.status, 201);
  const venda = await res.json();
  assert.equal(venda.valorFinal, 21);
  ids.venda = venda.id;
  const produto = await (await chamar('GET', `/api/produtos/${ids.produto}`)).json();
  assert.equal(produto.estoque, 37);
});

test('POST /api/vendas com estoque insuficiente retorna 400', async () => {
  const res = await chamar('POST', '/api/vendas', {
    produtoId: ids.produto, quantidade: 1000, clienteNome: 'Cliente', formaPagamento: 'Pix',
  });
  assert.equal(res.status, 400);
});

// ---------- DELETE ----------
test('DELETE /api/produtos/:id com vendas retorna 409', async () => {
  const res = await chamar('DELETE', `/api/produtos/${ids.produto}`);
  assert.equal(res.status, 409);
});

test('DELETE /api/agricultores/:id com produtos retorna 409', async () => {
  const res = await chamar('DELETE', `/api/agricultores/${ids.agricultor}`);
  assert.equal(res.status, 409);
});

test('PATCH /api/vendas/:id/status cancela a venda e devolve o estoque', async () => {
  const res = await chamar('PATCH', `/api/vendas/${ids.venda}/status`, { status: 'cancelada' });
  assert.equal(res.status, 200);
  const produto = await (await chamar('GET', `/api/produtos/${ids.produto}`)).json();
  assert.equal(produto.estoque, 40);
});

test('DELETE exclui produto e agricultor sem vínculos (204) e depois retorna 404', async () => {
  const ag = await (await chamar('POST', '/api/agricultores', {
    nome: 'Sem Vínculos', cpf: '999.999.999-99', telefone: '1',
  })).json();
  const pr = await (await chamar('POST', '/api/produtos', {
    nome: 'Produto Temporário', categoria: 'Teste', tipoVenda: 'Unidade', precoUnitario: 1, agricultorId: ag.id,
  })).json();

  assert.equal((await chamar('DELETE', `/api/produtos/${pr.id}`)).status, 204);
  assert.equal((await chamar('GET', `/api/produtos/${pr.id}`)).status, 404);
  assert.equal((await chamar('DELETE', `/api/agricultores/${ag.id}`)).status, 204);
  assert.equal((await chamar('GET', `/api/agricultores/${ag.id}`)).status, 404);
});

test('DELETE de id inexistente retorna 404', async () => {
  assert.equal((await chamar('DELETE', '/api/produtos/99999')).status, 404);
  assert.equal((await chamar('DELETE', '/api/agricultores/99999')).status, 404);
});

test('DELETE sem token retorna 401', async () => {
  const res = await fetch(`${base}/api/produtos/1`, { method: 'DELETE' });
  assert.equal(res.status, 401);
});

// ---------- Documentação ----------
test('GET /api/docs.json retorna a especificação OpenAPI', async () => {
  const res = await fetch(`${base}/api/docs.json`);
  assert.equal(res.status, 200);
  const spec = await res.json();
  assert.match(spec.openapi, /^3\./);
  assert.ok(spec.paths['/api/produtos/{id}'].delete, 'o DELETE de produtos deve estar documentado');
});

test('GET /api/docs/ serve a interface Swagger UI', async () => {
  const res = await fetch(`${base}/api/docs/`);
  assert.equal(res.status, 200);
  assert.match(await res.text(), /swagger/i);
});
