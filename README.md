# AgriGest — MVP Web Funcional
![CI](https://github.com/EduardoMagalhaes10/Projeto_Integrado4/actions/workflows/ci.yml/badge.svg)

Sistema de Gestão de Feiras Agroecológicas. Projeto desenvolvido para a disciplina
de Projeto Integrado III (ADS / CEAD UFCA) — Entregável Parcial 3 (EP3).

**Equipe:** Danilo Barros de Novaes, Filipi Emanuel Pinto Teixeira, Eduardo Magalhães,
Eyshila Serena Ferreira Mota, Patrícia Santos Ramos.

---

## 1. Descrição do projeto

### Objetivo do sistema

O AgriGest tem como objetivo digitalizar e simplificar a gestão de feiras
agroecológicas, permitindo o cadastro de agricultores e produtos, o registro de
vendas, o controle de estoque e o acompanhamento do desempenho comercial da feira,
tudo em uma única plataforma web.

### Problema que busca resolver

Feiras agroecológicas no interior do Ceará — e do Brasil em geral — costumam operar
sem nenhum sistema de gestão digital. Agricultores familiares controlam produtos,
estoque e vendas em cadernos físicos ou planilhas soltas, o que causa perda de
dados, dificulta a rastreabilidade ("quem vende o quê") e deixa a organização da
feira sem indicadores confiáveis para tomada de decisão. O AgriGest resolve isso
centralizando esses dados em uma plataforma acessível e fácil de operar mesmo por
usuários com pouca familiaridade digital.

### Público-alvo

- Organizadores e administradores de feiras agroecológicas e associações/cooperativas
  de agricultura familiar;
- Agricultores familiares que vendem seus produtos nessas feiras;
- Secretarias municipais de agricultura e órgãos de apoio à agricultura familiar,
  que podem usar os dados agregados do sistema como subsídio para políticas públicas.

### Principais funcionalidades implementadas neste MVP

- **Autenticação** com login, sessão via JWT (expira em 8h) e logout.
- **Agricultores**: cadastro, edição, listagem com busca, ativar/desativar, e total
  de vendas calculado automaticamente por agricultor.
- **Produtos**: cadastro, edição, listagem com busca, indicador visual de estoque
  (ok / baixo / esgotado) e vínculo direto com o agricultor responsável.
- **Vendas**: registro com cálculo automático de valores (unitário, desconto,
  total), baixa automática do estoque do produto vendido, validação de estoque
  insuficiente e fluxo de status (pendente → concluída / cancelada), com devolução
  automática do estoque ao cancelar uma venda.
- **Dashboard**: indicadores em tempo real (agricultores ativos, produtos com
  estoque baixo, vendas do dia, faturamento do mês) e lista das últimas vendas
  registradas.

---

## 2. Tecnologias utilizadas

| Camada | Tecnologia | Por que foi escolhida |
|---|---|---|
| Backend | **Node.js + Express 5** | Curva de aprendizado baixa para a equipe, ecossistema maduro para APIs REST e fácil integração com o restante do stack JavaScript já usado no frontend. |
| Autenticação | **jsonwebtoken (JWT)** + **bcryptjs** | JWT permite autenticação stateless (sem sessão em memória no servidor), simples de validar em cada rota protegida; bcryptjs faz o hash seguro das senhas antes de gravar no banco. |
| Banco de dados | **`node:sqlite`** (módulo nativo do Node.js) | Zero dependências externas e zero configuração para rodar localmente — importante para um MVP que precisa ser fácil de testar. O schema foi desenhado sem recursos exclusivos do SQLite, para facilitar uma futura migração. |
| Configuração | **dotenv** | Mantém segredos (chave JWT, porta, caminho do banco) fora do código-fonte, em variáveis de ambiente. |
| CORS | **cors** | Permite que o frontend (servido separadamente, como arquivo estático) faça requisições à API sem bloqueio do navegador. |
| Frontend | **HTML5 + CSS3 + JavaScript puro (ES6+)**, sem framework e sem build step | O time já vinha de um protótipo estático em HTML/CSS/JS (etapas anteriores); manter JS puro evitou a curva de aprendizado de um framework extra e simplificou a execução (basta abrir o `index.html`). |
| Versionamento | **Git + GitHub** | Controle de versão colaborativo e histórico de commits da equipe. |

> O [documento de arquitetura do EP2](../EP2_AgriGest_Modelo_Arquitetural.docx) previa
> PostgreSQL + Prisma como solução de banco de dados para produção. Para a execução
> local deste MVP optamos pelo `node:sqlite`, por não exigir nenhuma instalação
> adicional — o schema SQL (`backend/src/db/schema.sql`) foi escrito para ser
> facilmente portado para PostgreSQL quando essa migração for feita.

---

## 3. Estrutura do projeto

```
Projeto_Integrado4/
├── .github/workflows/ci.yml       pipeline de integração contínua (GitHub Actions)
├── backend/                        API REST em Node.js + Express
│   ├── src/
│   │   ├── server.js               ponto de entrada — inicia o servidor HTTP
│   │   ├── app.js                  configuração do Express (middlewares, rotas)
│   │   ├── controllers/            regras de negócio de cada recurso
│   │   │   ├── auth.controller.js
│   │   │   ├── agricultores.controller.js
│   │   │   ├── produtos.controller.js
│   │   │   ├── vendas.controller.js
│   │   │   └── dashboard.controller.js
│   │   ├── routes/                 definição dos endpoints (mapeiam URL → controller)
│   │   │   ├── auth.routes.js
│   │   │   ├── agricultores.routes.js
│   │   │   ├── produtos.routes.js
│   │   │   ├── vendas.routes.js
│   │   │   └── dashboard.routes.js
│   │   ├── middleware/
│   │   │   └── auth.js             validação do token JWT nas rotas protegidas
│   │   └── db/
│   │       ├── connection.js       abre a conexão com o banco SQLite
│   │       ├── schema.sql          definição das tabelas (usuarios, agricultores, produtos, vendas)
│   │       └── seed.js             popula o banco com dados iniciais de demonstração
│   ├── data/                       arquivo do banco SQLite (gerado pelo seed, não versionado)
│   ├── tests/api.test.js           testes automatizados da API
│   ├── .env.example                modelo de variáveis de ambiente
│   └── package.json
└── frontend/                       Interface web (HTML + CSS + JS puro)
    ├── index.html                  single-page app: login, dashboard e telas de CRUD
    ├── css/style.css
    └── js/
        ├── api.js                  camada de comunicação com a API (fetch + token)
        └── app.js                  lógica de navegação entre telas e manipulação do DOM
```

---

## 4. Pré-requisitos

- **Node.js 22.5 ou superior** (necessário porque o backend usa o módulo nativo
  `node:sqlite`, ainda experimental — você verá um aviso `ExperimentalWarning` no
  console ao iniciar o servidor; isso é esperado e não afeta o funcionamento).
  Verifique sua versão com `node -v`. Se estiver em uma versão mais antiga, atualize
  com [nvm](https://github.com/nvm-sh/nvm) (`nvm install 22 && nvm use 22`) ou baixe
  em [nodejs.org](https://nodejs.org).
- Um navegador moderno (Chrome, Firefox, Edge) para abrir o frontend.

## 5. Instalação e execução

### 5.1. Backend (API)

```bash
cd backend
npm install
cp .env.example .env   # copie o modelo e ajuste se necessário (valores padrão já funcionam localmente)
npm run seed            # cria o banco de dados e popula com dados iniciais
npm start                # inicia a API em http://localhost:3001
```

Login de demonstração criado pelo seed:

- **Email:** admin@agrigest.com
- **Senha:** agrigest123

O comando `npm run seed` é idempotente — pode ser executado novamente sem duplicar
registros (ele verifica o que já existe antes de inserir).

### 5.2. Frontend

Com o backend rodando, basta abrir o arquivo `frontend/index.html` diretamente no
navegador (duplo clique, ou `Arquivo > Abrir`). Não há build, nem dependências —
é HTML/CSS/JS puro.

Se preferir servir por HTTP em vez de abrir como `file://` (opcional, mas evita
restrições do navegador em alguns sistemas), qualquer servidor estático funciona,
por exemplo:

```bash
cd frontend
npx serve .
# ou: python3 -m http.server 5500
```

O frontend está configurado para chamar a API em `http://localhost:3001/api`
(veja `frontend/js/api.js`, constante `API_BASE`, caso queira mudar a porta).

### 5.3. Acesso ao sistema

1. Abra o frontend no navegador;
2. Faça login com `admin@agrigest.com` / `agrigest123`;
3. Você será direcionado ao Dashboard, com o menu lateral para acessar
   Agricultores, Produtos e Vendas.

---

## 6. Processo de desenvolvimento

- **Divisão de tarefas:** a equipe manteve a divisão de papéis definida desde as
  etapas anteriores do projeto, com cada integrante responsável por uma frente
  (modelagem de dados, backend, frontend e documentação), integrando o trabalho por
  meio de commits no GitHub.
- **Uso do GitHub:** este repositório (`Projeto_Integrado4`) dá continuidade ao MVP desenvolvido no
  Projeto Integrado III (repositório `Agrigest`).
- **Estratégia de versionamento:** commits incrementais por funcionalidade
  (autenticação, CRUD de agricultores, produtos, vendas, dashboard).
- **Dificuldades encontradas e soluções adotadas:** durante a preparação desta
  entrega identificamos que a pasta `backend/src` — com todo o código-fonte da
  API — não havia sido enviada ao repositório remoto em um envio anterior (ficou
  apenas na máquina local de quem desenvolveu o backend). Isso foi corrigido nesta
  entrega, junto com uma limpeza do versionamento do backend: removemos
  `node_modules` e o arquivo `.env` (que continha um segredo de desenvolvimento) do
  controle de versão, adicionando um `.gitignore` e um `.env.example` como modelo,
  seguindo boas práticas de repositórios Node.js.

> *Espaço para a equipe complementar: dificuldades técnicas específicas enfrentadas
> durante a implementação do backend/frontend, decisões de escopo do MVP, e como o
> trabalho foi combinado entre os integrantes ao longo da Sprint 3.*

---

## 7. Demonstração do MVP

- **Tela inicial:** tela de login, única página acessível sem autenticação.
- **Fluxo de navegação:** login → Dashboard → menu lateral (Agricultores, Produtos,
  Vendas) → telas de listagem de cada recurso, com botões para cadastrar/editar.
- **Principais funcionalidades:** cadastro e edição de agricultores e produtos,
  registro de vendas com cálculo automático de valores e baixa de estoque, e
  Dashboard com indicadores em tempo real.

> *Adicionar aqui prints de tela do sistema em funcionamento (login, dashboard,
> listagem de agricultores/produtos, registro de venda). Recomendamos capturar as
> telas com o sistema já rodando localmente e salvar em uma pasta `docs/imagens/`
> dentro deste diretório, referenciando-as aqui com `![descrição](docs/imagens/arquivo.png)`.*

## 8. Vídeo de apresentação

> *Link do vídeo (YouTube não listado, Google Drive ou plataforma equivalente):* `[inserir link aqui]`

---

## 9. Como utilizar a aplicação

*(Componente Extensionista)*

O AgriGest pode ser acessado por qualquer pessoa responsável pela organização de
uma feira agroecológica ou por um agricultor familiar que participe dela. Após
receber um login de acesso (criado pelo administrador do sistema), o usuário abre
o sistema no navegador, entra com e-mail e senha, e chega direto ao Dashboard, onde
já visualiza um resumo do dia: quantos agricultores estão ativos, quais produtos
estão com estoque baixo, quantas vendas já foram feitas e qual o faturamento do
período.

Para usar as principais funcionalidades, o usuário navega pelo menu lateral:

- Em **Agricultores**, cadastra um novo produtor com seus dados de contato e
  localização, ou edita um cadastro existente;
- Em **Produtos**, vincula um produto ao agricultor responsável, define o preço,
  o tipo de venda (kg, litro, unidade, caixa) e um estoque mínimo, para que o
  sistema avise quando esse produto estiver acabando;
- Em **Vendas**, registra uma venda escolhendo o produto e a quantidade — o
  sistema calcula o valor automaticamente, aplica desconto se houver, e já
  desconta a quantidade vendida do estoque do produto, sem precisar de conta
  manual.

O problema que a aplicação busca resolver é a falta de controle digital nas feiras
agroecológicas: hoje, a maioria dos feirantes e organizações de agricultura
familiar da região registra vendas e estoque em papel, o que dificulta saber, em
tempo real, quanto já foi vendido, o que está em falta e qual o desempenho de cada
agricultor. Com o AgriGest, essas informações ficam centralizadas e acessíveis
imediatamente.

Podem se beneficiar da solução:

- **Cooperativas e associações de agricultura familiar**, que organizam feiras
  semanais e precisam de uma visão consolidada de todos os produtores e produtos;
- **Agricultores individuais**, que passam a ter um controle simples do que
  produzem e vendem, sem depender de cadernos ou planilhas;
- **Prefeituras e secretarias de agricultura**, que podem usar os dados agregados
  do sistema para embasar políticas de apoio à agricultura familiar.

Como exemplo real de uso: uma cooperativa com 15 produtores em Itapipoca-CE pode
cadastrar todos os agricultores e seus produtos no início da temporada e, durante
cada feira semanal, registrar as vendas conforme elas acontecem. Ao final do dia,
o Dashboard mostra o faturamento total e sinaliza quais produtos precisam ser
repostos para a próxima feira — uma tarefa que, sem o sistema, dependeria de somar
manualmente anotações em papel.

Acreditamos que essa digitalização gera impacto positivo real: reduz o tempo gasto
com controle manual, diminui erros de cálculo em vendas, evita que um agricultor
perca uma venda por falta de um produto que já estava em falta há dias sem que
ninguém percebesse, e dá visibilidade a dados que hoje se perdem — contribuindo
para a sustentabilidade financeira da agricultura familiar da região.

---

## 10. Próximos passos sugeridos

- Migrar de `node:sqlite` para PostgreSQL + Prisma em um ambiente de produção,
  conforme a arquitetura documentada no EP2.
- Ampliar os testes automatizados (unitários nos controllers, end-to-end no fluxo
  do frontend).
- Adicionar paginação nas listagens para volumes maiores de dados.
- Adicionar página de relatórios (o item "Relatórios" do menu hoje aponta para o
  Dashboard como placeholder).
- Publicar a aplicação (backend e frontend) em um serviço de hospedagem, para que
  possa ser acessada por um link público.

---

## 11. Integração Contínua (CI) com GitHub Actions

### O que é integração contínua?
Vou explicar do jeito que a gente entendeu. Quando várias pessoas
programam o mesmo projeto, é muito fácil alguém mexer numa coisa e,
sem querer, estragar outra. E o pior: ninguém percebe na hora.

A integração contínua (a gente também chama de CI) resolve isso. Toda
vez que alguém envia uma mudança para o repositório, um robô entra em
ação sozinho: ele baixa o projeto, instala tudo do zero e roda os
testes. Se estiver tudo certo, aparece um ✅ verde. Se alguma coisa
quebrou, aparece um ❌ vermelho, dizendo onde foi o problema.

Pensa assim: você mexe numa linha do login e acha que ficou certo. Sem
CI, o erro só aparece quando outra pessoa for usar o sistema, talvez
dias depois, e ninguém sabe qual mudança causou aquilo. Com CI, o robô
testa o login logo depois do envio e já te avisa. Dá para consertar
na hora, antes de atrapalhar o resto do grupo.

### Por que isso importa para quem está aprendendo a programar?
Pra quem está começando, errar faz parte, e a CI deixa isso mais
tranquilo:

- **O erro aparece rápido.** Você descobre o problema minutos depois,
  com o código ainda fresco na cabeça, e não só na hora da entrega.
- **Dá menos medo de mexer no código.** Se algo quebrar, os testes
  avisam. Então a gente pode tentar, testar e aprender sem tanto receio.
- **Trabalhar em grupo fica mais leve.** A mudança de um colega não
  derruba a sua sem aviso, e a sua também não derruba a dele.
- **É o que acontece no mercado de trabalho.** Muitas equipes de
  software usam CI no dia a dia, então aprender isso agora já é um
  passo para o estágio e o primeiro emprego.

Neste projeto, o robô é o GitHub Actions. Logo abaixo, a gente mostra
como ele foi configurado.

### Objetivo neste projeto
Garantir que o backend do AgriGest (Node.js + Express + SQLite) continue
funcionando a cada `push` ou `pull request` na branch `main`.

### Como o pipeline funciona
O arquivo [`.github/workflows/ci.yml`](.github/workflows/ci.yml) executa, em uma máquina Ubuntu limpa:

1. **Checkout** do código;
2. **Node.js 22** (o backend usa `node:sqlite`, que exige Node 22.5+);
3. **`npm install`** dentro de `backend/`;
4. **`npm run check`**: verifica a sintaxe de todos os arquivos `.js`;
5. **`npm test`**: roda os testes automatizados (`backend/tests/api.test.js`), que criam um
   banco temporário, populam com o seed e testam a API (health, login válido e
   inválido, rotas protegidas com e sem token, listagens e rota 404).

O resultado aparece na aba **Actions** do GitHub: ✅ tudo certo, ❌ algo falhou.

### Como rodar os testes na sua máquina

```bash
cd backend
npm install
npm run check
npm test
```

#### Sem instalar nada: rodando no GitHub Codespaces

Se não for possível instalar o Node.js no seu computador, dá para rodar os testes direto no navegador:

1. No repositório, clique em **Code → Codespaces → Create codespace on main**.
2. No terminal que abrir, confira `node -v`. O projeto precisa do Node 22.5 ou mais; se aparecer uma versão menor, rode `nvm install 22` e depois `nvm use 22`.
3. Rode `cd backend`, depois `npm install`, `npm run check` e `npm test`.
4. O esperado é a verificação sem erros e todos os testes passando.

---

## 12. API RESTful: documentação, testes e usos (EP2)

O backend do AgriGest é uma **API RESTful** que troca dados em JSON pelo protocolo HTTP. Ela tem
**22 rotas** organizadas em cinco recursos (autenticação, agricultores, produtos, vendas e dashboard),
usa os métodos **GET, POST, PUT, PATCH e DELETE** e devolve códigos de status HTTP coerentes
(200, 201, 204, 400, 401, 404 e 409).

### 12.1. Documentação da API

A documentação foi feita no padrão **OpenAPI 3.0** e é exibida de forma interativa pelo **Swagger UI**.
Com a API rodando:

| O quê | Endereço |
|---|---|
| Documentação interativa (Swagger UI) | http://localhost:3001/api/docs |
| Especificação em JSON (importável no Postman ou Insomnia) | http://localhost:3001/api/docs.json |

Cada rota documentada traz a descrição, os parâmetros, o corpo da requisição, exemplos de resposta
e os erros possíveis. O código-fonte da especificação está em
[`backend/src/docs/openapi.js`](backend/src/docs/openapi.js).

### 12.2. Como executar a API localmente

Os passos completos estão na seção [5.1](#51-backend-api). Em resumo (precisa de **Node.js 22.5 ou superior**):

```bash
cd backend
npm install
cp .env.example .env   # no Windows (PowerShell): copy .env.example .env
npm run seed           # cria o banco e os dados de demonstração
npm start              # API em http://localhost:3001
```

Depois, abra http://localhost:3001/api/docs no navegador.

### 12.3. Rotas disponíveis

Todas as rotas exigem o cabeçalho `Authorization: Bearer <token>`, exceto `/api/health` e `/api/auth/login`.

| Método | Rota | O que faz | Sucesso |
|---|---|---|---|
| GET | `/api/health` | Verifica se a API está no ar | 200 |
| POST | `/api/auth/login` | Faz login e devolve o token JWT | 200 |
| GET | `/api/auth/me` | Dados do usuário autenticado | 200 |
| GET | `/api/agricultores` | Lista agricultores (filtros `busca` e `status`) | 200 |
| GET | `/api/agricultores/options` | Lista simplificada de agricultores ativos | 200 |
| GET | `/api/agricultores/:id` | Busca um agricultor | 200 |
| POST | `/api/agricultores` | Cadastra um agricultor | 201 |
| PUT | `/api/agricultores/:id` | Atualiza os dados de um agricultor | 200 |
| PATCH | `/api/agricultores/:id/status` | Ativa ou inativa o agricultor | 200 |
| DELETE | `/api/agricultores/:id` | Exclui um agricultor sem produtos | 204 |
| GET | `/api/produtos` | Lista produtos (filtro `busca`) | 200 |
| GET | `/api/produtos/options` | Lista simplificada de produtos ativos | 200 |
| GET | `/api/produtos/:id` | Busca um produto | 200 |
| POST | `/api/produtos` | Cadastra um produto | 201 |
| PUT | `/api/produtos/:id` | Atualiza os dados de um produto | 200 |
| PATCH | `/api/produtos/:id/status` | Ativa ou desativa o produto | 200 |
| DELETE | `/api/produtos/:id` | Exclui um produto sem vendas | 204 |
| GET | `/api/vendas` | Lista vendas (filtros `busca` e `status`) | 200 |
| GET | `/api/vendas/:id` | Busca uma venda | 200 |
| POST | `/api/vendas` | Registra uma venda e baixa o estoque | 201 |
| PATCH | `/api/vendas/:id/status` | Conclui, deixa pendente ou cancela uma venda | 200 |
| GET | `/api/dashboard` | Indicadores gerais da feira | 200 |

### 12.4. Como testar a API

**Opção 1: pelo Swagger UI (a mais simples, funciona em qualquer sistema)**

1. Abra http://localhost:3001/api/docs.
2. Em `POST /api/auth/login`, clique em **Try it out**, mantenha o exemplo
   (`admin@agrigest.com` / `agrigest123`) e clique em **Execute**.
3. Copie o valor do campo `token` da resposta.
4. Clique no botão **Authorize** (cadeado, no topo), cole o token e confirme.
5. Agora é só abrir qualquer rota, clicar em **Try it out** e **Execute**.

**Opção 2: pelo terminal, com `curl`** (Linux, macOS ou Git Bash no Windows)

Os exemplos abaixo foram executados na API real, com os dados de demonstração do seed.

*1. Login (POST)*

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@agrigest.com","senha":"agrigest123"}'
```

Resposta (`200 OK`), com o token encurtado:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "usuario": { "id": 1, "nome": "Administrador AgriGest", "email": "admin@agrigest.com", "papel": "admin" }
}
```

Guarde o token numa variável para os próximos comandos:

```bash
TOKEN="cole_o_token_aqui"
```

*2. Listar agricultores com filtro (GET)*

```bash
curl "http://localhost:3001/api/agricultores?busca=Francisca" -H "Authorization: Bearer $TOKEN"
```

Resposta (`200 OK`):

```json
{
  "total": 1,
  "dados": [
    {
      "id": 1, "nome": "Francisca Rodrigues", "cpf": "007.355.444-55", "email": "francisca@email.com",
      "telefone": "(88) 98879-5522", "cidade": "Itapipoca", "estado": "CE",
      "ativo": true, "totalVendas": 37.5
    }
  ]
}
```

*3. Cadastrar um agricultor (POST)*

```bash
curl -X POST http://localhost:3001/api/agricultores \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"nome":"Raimunda Sousa","cpf":"111.222.333-44","telefone":"(88) 99999-0000","cidade":"Itapipoca","estado":"CE"}'
```

Resposta (`201 Created`):

```json
{ "id": 5, "nome": "Raimunda Sousa", "cpf": "111.222.333-44", "telefone": "(88) 99999-0000",
  "cidade": "Itapipoca", "estado": "CE", "ativo": true, "totalVendas": 0 }
```

Repetir o mesmo CPF devolve `409 Conflict`:

```json
{ "erro": "Já existe um agricultor cadastrado com este CPF." }
```

*4. Atualizar um agricultor (PUT)*: só os campos enviados mudam.

```bash
curl -X PUT http://localhost:3001/api/agricultores/5 \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"telefone":"(88) 98888-7777"}'
```

Resposta (`200 OK`): o agricultor completo, agora com `"telefone": "(88) 98888-7777"`.

*5. Cadastrar um produto (POST)*

```bash
curl -X POST http://localhost:3001/api/produtos \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"nome":"Banana prata","categoria":"Frutas","tipoVenda":"kg","precoUnitario":6.5,"estoque":40,"agricultorId":5}'
```

Resposta (`201 Created`):

```json
{ "id": 5, "nome": "Banana prata", "categoria": "Frutas", "tipoVenda": "kg", "precoUnitario": 6.5,
  "estoque": 40, "estoqueMinimo": 10, "ativo": true, "agricultorId": 5,
  "agricultorNome": "Raimunda Sousa", "stockStatus": "ok" }
```

*6. Registrar uma venda (POST)*: o valor final é calculado e o estoque é baixado.

```bash
curl -X POST http://localhost:3001/api/vendas \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"produtoId":5,"quantidade":3,"clienteNome":"João Pereira","formaPagamento":"Pix"}'
```

Resposta (`201 Created`):

```json
{ "id": 5, "produtoId": 5, "produtoNome": "Banana prata", "quantidade": 3, "valorUnitario": 6.5,
  "desconto": 0, "valorFinal": 19.5, "clienteNome": "João Pereira", "formaPagamento": "Pix", "status": "concluida" }
```

*7. Excluir (DELETE)*: a API protege o histórico.

```bash
curl -i -X DELETE http://localhost:3001/api/produtos/5 -H "Authorization: Bearer $TOKEN"
```

Como o produto já tem venda, a resposta é `409 Conflict`:

```json
{ "erro": "Não é possível excluir: o produto possui vendas registradas. Desative-o em vez de excluir." }
```

Um agricultor sem produtos, ao contrário, é excluído com sucesso: a resposta é `204 No Content`, sem corpo,
e uma nova consulta a ele devolve `404 Not Found`.

*8. Requisição sem token*

```bash
curl http://localhost:3001/api/produtos
```

Resposta (`401 Unauthorized`):

```json
{ "erro": "Token de autenticação ausente ou inválido." }
```

**Opção 3: testes automatizados.** O comando `npm test` (dentro de `backend/`) roda 30 testes que
exercitam as rotas de login, listagem, criação, atualização, exclusão, regras de negócio e a própria documentação.
Eles rodam sozinhos no GitHub Actions a cada `push` e `pull request` (veja a seção 11).

### 12.5. Por que cada método HTTP foi usado

- **GET**: só consulta dados, sem alterar nada. Pode ser repetido sem efeito colateral (listar e buscar por id).
- **POST**: cria um recurso novo e devolve `201 Created` (agricultor, produto, venda) ou executa uma ação, como o login.
- **PUT**: atualiza os dados de um registro existente. Os campos não enviados são mantidos.
- **PATCH**: altera só uma parte do recurso. Usamos para a situação (ativo/inativo e o status da venda), porque
  é uma mudança pequena e específica, diferente de editar o cadastro inteiro.
- **DELETE**: remove um registro e devolve `204 No Content`. Só funciona quando não quebra o histórico: produto com
  vendas e agricultor com produtos recebem `409 Conflict`, e a alternativa é desativar ou inativar. **Vendas não são
  excluídas**: elas são canceladas por `PATCH`, o que devolve o estoque e preserva o registro financeiro.

Códigos de erro usados: `400` (dados inválidos ou ausentes), `401` (sem token ou token inválido),
`404` (registro ou rota inexistente) e `409` (conflito com uma regra de negócio, como CPF repetido).

### 12.6. Possíveis usos da nossa API

Quando a gente começou o AgriGest, a ideia era resolver um problema simples: quem vende em feira
normalmente anota tudo no caderno, ou na memória. No fim do dia, ninguém sabe ao certo, quanto vendeu,
o que sobrou e o que está acabando. A API existe para organizar isso. Pensando em como ela poderia
ser usada na vida real, imaginamos alguns cenários:

- **Um agricultor numa feira do interior do Ceará.** Ele poderia usar um aplicativo simples no
  celular, ligado à nossa API, para registrar cada venda na hora (`POST /api/vendas`). O estoque
  desce sozinho, e no fim da feira ele vê o que vendeu e quais produtos estão com pouco estoque,
  sem refazer conta nenhuma.
- **Uma cooperativa de pequenos produtores.** Com os agricultores e produtos cadastrados num só
  lugar, quem coordena poderia usar o `GET /api/dashboard` para ver o faturamento do mês e os
  produtos com estoque baixo, e assim combinar o que cada um vai plantar para a próxima feira.
- **Uma escola ou um restaurante da região.** Quem compra poderia consultar `GET /api/produtos` para
  saber o que está disponível e a que preço, e fazer o pedido direto com quem produz, sem
  intermediário.
- **Outros sistemas.** Como a API é documentada e devolve JSON, um site da feira, um bot de WhatsApp
  para consultar preços ou um painel da prefeitura poderiam se conectar a ela sem mexer no banco de
  dados.

Para quem produz em pequena escala, o ganho seria menos desperdício, menos erro de conta e mais
informação na hora de negociar e planejar. Também temos consciência dos limites: o AgriGest ainda é
um protótipo, com um único usuário de demonstração e um banco SQLite. Para um uso real, faltariam,
por exemplo, cadastro de vários usuários e um banco mais robusto. Mesmo assim, ele mostra que uma API
bem organizada, documentada e testada já é um bom ponto de partida para levar a tecnologia a quem
mais precisa dela.
