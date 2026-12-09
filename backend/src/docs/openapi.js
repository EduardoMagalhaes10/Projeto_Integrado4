// Documentação da API do AgriGest no padrão OpenAPI 3.0.
// É exibida em /api/docs (Swagger UI) e disponível em JSON em /api/docs.json.

const erro = (descricao, exemplo) => ({
  description: descricao,
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' }, example: { erro: exemplo } } },
});

const resp401 = erro('Token ausente, inválido ou expirado.', 'Token de autenticação ausente ou inválido.');
const resp404 = (recurso) => erro(`${recurso} não encontrado(a).`, `${recurso} não encontrado(a).`);
const seguro = [{ bearerAuth: [] }];
const idParam = { name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 }, description: 'Identificador do registro.' };

module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'AgriGest API',
    version: '1.0.0',
    description:
      'API RESTful do AgriGest, sistema de gestão de feiras agroecológicas. ' +
      'Permite cadastrar agricultores e produtos, registrar vendas com controle de estoque e consultar indicadores.\n\n' +
      '**Como autenticar:** faça `POST /api/auth/login`, copie o campo `token` da resposta, clique em **Authorize** ' +
      'e cole o token. Todas as rotas, exceto `/api/health` e `/api/auth/login`, exigem esse token.\n\n' +
      '**Usuário de demonstração (criado pelo seed):** `admin@agrigest.com` / `agrigest123`.',
  },
  // URL relativa: o Swagger UI chama a API no mesmo endereço em que a página foi aberta
  // (funciona no computador, no GitHub Codespaces ou em qualquer servidor).
  servers: [{ url: '/', description: 'Servidor atual (mesmo endereço desta página)' }],
  tags: [
    { name: 'Sistema', description: 'Verificação de disponibilidade da API.' },
    { name: 'Autenticação', description: 'Login e identificação do usuário (JWT).' },
    { name: 'Agricultores', description: 'Cadastro de agricultores familiares.' },
    { name: 'Produtos', description: 'Cadastro de produtos e controle de estoque.' },
    { name: 'Vendas', description: 'Registro de vendas e cancelamento.' },
    { name: 'Dashboard', description: 'Indicadores gerais da feira.' },
  ],
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: {
      Erro: { type: 'object', properties: { erro: { type: 'string' } } },
      Usuario: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          nome: { type: 'string', example: 'Administrador AgriGest' },
          email: { type: 'string', example: 'admin@agrigest.com' },
          papel: { type: 'string', enum: ['admin', 'operador'], example: 'admin' },
        },
      },
      Agricultor: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 5 },
          nome: { type: 'string', example: 'Raimunda Sousa' },
          cpf: { type: 'string', example: '111.222.333-44' },
          email: { type: 'string', nullable: true, example: 'raimunda@email.com' },
          telefone: { type: 'string', example: '(88) 99999-0000' },
          endereco: { type: 'string', nullable: true, example: 'Sítio Nova Esperança' },
          cidade: { type: 'string', nullable: true, example: 'Itapipoca' },
          estado: { type: 'string', nullable: true, example: 'CE' },
          cep: { type: 'string', nullable: true, example: '62500-000' },
          ativo: { type: 'boolean', example: true },
          createdAt: { type: 'string', example: '2026-11-20 14:30:00' },
          totalVendas: { type: 'number', description: 'Soma das vendas não canceladas dos produtos do agricultor.', example: 0 },
        },
      },
      AgricultorEntrada: {
        type: 'object',
        required: ['nome', 'cpf', 'telefone'],
        properties: {
          nome: { type: 'string', example: 'Raimunda Sousa' },
          cpf: { type: 'string', example: '111.222.333-44' },
          email: { type: 'string', example: 'raimunda@email.com' },
          telefone: { type: 'string', example: '(88) 99999-0000' },
          endereco: { type: 'string', example: 'Sítio Nova Esperança' },
          cidade: { type: 'string', example: 'Itapipoca' },
          estado: { type: 'string', example: 'CE' },
          cep: { type: 'string', example: '62500-000' },
          ativo: { type: 'boolean', example: true },
        },
      },
      Produto: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 7 },
          nome: { type: 'string', example: 'Banana prata' },
          categoria: { type: 'string', example: 'Frutas' },
          descricao: { type: 'string', nullable: true, example: 'Cacho com cerca de 5 kg' },
          tipoVenda: { type: 'string', enum: ['kg', 'Litro', 'Unidade', 'Caixa'], example: 'kg' },
          precoUnitario: { type: 'number', example: 6.5 },
          estoque: { type: 'number', example: 40 },
          estoqueMinimo: { type: 'number', example: 10 },
          ativo: { type: 'boolean', example: true },
          agricultorId: { type: 'integer', example: 1 },
          agricultorNome: { type: 'string', example: 'Francisca Rodrigues' },
          stockStatus: { type: 'string', enum: ['ok', 'low', 'out'], description: 'ok = estoque acima do mínimo; low = no mínimo ou abaixo; out = zerado.', example: 'ok' },
          createdAt: { type: 'string', example: '2026-11-20 14:30:00' },
        },
      },
      ProdutoEntrada: {
        type: 'object',
        required: ['nome', 'categoria', 'tipoVenda', 'precoUnitario', 'agricultorId'],
        properties: {
          nome: { type: 'string', example: 'Banana prata' },
          categoria: { type: 'string', example: 'Frutas' },
          descricao: { type: 'string', example: 'Cacho com cerca de 5 kg' },
          tipoVenda: { type: 'string', enum: ['kg', 'Litro', 'Unidade', 'Caixa'], example: 'kg' },
          precoUnitario: { type: 'number', example: 6.5 },
          estoque: { type: 'number', example: 40 },
          estoqueMinimo: { type: 'number', example: 10 },
          agricultorId: { type: 'integer', example: 1 },
          ativo: { type: 'boolean', example: true },
        },
      },
      Venda: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 12 },
          produtoId: { type: 'integer', example: 7 },
          produtoNome: { type: 'string', example: 'Banana prata' },
          quantidade: { type: 'number', example: 3 },
          valorUnitario: { type: 'number', example: 6.5 },
          desconto: { type: 'number', example: 0 },
          valorFinal: { type: 'number', description: 'quantidade x valorUnitario - desconto.', example: 19.5 },
          clienteNome: { type: 'string', example: 'João Pereira' },
          clienteCpf: { type: 'string', nullable: true, example: '000.111.222-33' },
          clienteTelefone: { type: 'string', nullable: true, example: '(88) 98888-1111' },
          formaPagamento: { type: 'string', example: 'Pix' },
          status: { type: 'string', enum: ['concluida', 'pendente', 'cancelada'], example: 'concluida' },
          observacoes: { type: 'string', nullable: true },
          createdAt: { type: 'string', example: '2026-11-20 14:35:00' },
        },
      },
      VendaEntrada: {
        type: 'object',
        required: ['produtoId', 'quantidade', 'clienteNome', 'formaPagamento'],
        properties: {
          produtoId: { type: 'integer', example: 7 },
          quantidade: { type: 'number', example: 3 },
          desconto: { type: 'number', example: 0 },
          clienteNome: { type: 'string', example: 'João Pereira' },
          clienteCpf: { type: 'string', example: '000.111.222-33' },
          clienteTelefone: { type: 'string', example: '(88) 98888-1111' },
          formaPagamento: { type: 'string', example: 'Pix' },
          status: { type: 'string', enum: ['concluida', 'pendente', 'cancelada'], default: 'concluida' },
          observacoes: { type: 'string' },
        },
      },
    },
  },
  paths: {
    '/api/health': {
      get: {
        tags: ['Sistema'], summary: 'Verifica se a API está no ar', security: [],
        responses: { 200: { description: 'API disponível.', content: { 'application/json': { example: { status: 'ok', servico: 'AgriGest API' } } } } },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Autenticação'], summary: 'Faz login e retorna um token JWT', security: [],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['email', 'senha'], properties: { email: { type: 'string' }, senha: { type: 'string' } } }, example: { email: 'admin@agrigest.com', senha: 'agrigest123' } } },
        },
        responses: {
          200: { description: 'Login realizado. O token vale por 8 horas.', content: { 'application/json': { example: { token: 'eyJhbGciOi...', usuario: { id: 1, nome: 'Administrador AgriGest', email: 'admin@agrigest.com', papel: 'admin' } } } } },
          400: erro('E-mail ou senha não informados.', 'Informe email e senha.'),
          401: erro('Credenciais inválidas.', 'Email ou senha inválidos.'),
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Autenticação'], summary: 'Retorna os dados do usuário autenticado', security: seguro,
        responses: { 200: { description: 'Usuário do token.', content: { 'application/json': { schema: { type: 'object', properties: { usuario: { $ref: '#/components/schemas/Usuario' } } } } } }, 401: resp401 },
      },
    },
    '/api/agricultores': {
      get: {
        tags: ['Agricultores'], summary: 'Lista agricultores', security: seguro,
        parameters: [
          { name: 'busca', in: 'query', schema: { type: 'string' }, description: 'Filtra por nome ou CPF.' },
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['ativo', 'inativo'] }, description: 'Filtra por situação.' },
        ],
        responses: { 200: { description: 'Lista de agricultores.', content: { 'application/json': { schema: { type: 'object', properties: { total: { type: 'integer' }, dados: { type: 'array', items: { $ref: '#/components/schemas/Agricultor' } } } } } } }, 401: resp401 },
      },
      post: {
        tags: ['Agricultores'], summary: 'Cadastra um agricultor', security: seguro,
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/AgricultorEntrada' } } } },
        responses: {
          201: { description: 'Agricultor criado.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Agricultor' } } } },
          400: erro('Campos obrigatórios ausentes.', 'Nome, CPF e telefone são obrigatórios.'),
          401: resp401,
          409: erro('CPF já cadastrado.', 'Já existe um agricultor cadastrado com este CPF.'),
        },
      },
    },
    '/api/agricultores/options': {
      get: {
        tags: ['Agricultores'], summary: 'Lista simplificada (id e nome) de agricultores ativos', description: 'Usada para preencher listas de seleção.', security: seguro,
        responses: { 200: { description: 'Agricultores ativos.', content: { 'application/json': { example: [{ id: 1, nome: 'Francisca Rodrigues' }] } } }, 401: resp401 },
      },
    },
    '/api/agricultores/{id}': {
      get: {
        tags: ['Agricultores'], summary: 'Busca um agricultor pelo id', security: seguro, parameters: [idParam],
        responses: { 200: { description: 'Agricultor encontrado.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Agricultor' } } } }, 401: resp401, 404: resp404('Agricultor') },
      },
      put: {
        tags: ['Agricultores'], summary: 'Atualiza os dados de um agricultor', description: 'Campos não enviados permanecem como estavam.', security: seguro, parameters: [idParam],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/AgricultorEntrada' } } } },
        responses: { 200: { description: 'Agricultor atualizado.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Agricultor' } } } }, 401: resp401, 404: resp404('Agricultor'), 409: erro('CPF já usado por outro agricultor.', 'Já existe outro agricultor com este CPF.') },
      },
      delete: {
        tags: ['Agricultores'], summary: 'Exclui um agricultor', description: 'Só é permitido se o agricultor não tiver produtos cadastrados. Caso tenha, use `PATCH /api/agricultores/{id}/status` para inativá-lo.', security: seguro, parameters: [idParam],
        responses: { 204: { description: 'Agricultor excluído (sem corpo na resposta).' }, 401: resp401, 404: resp404('Agricultor'), 409: erro('Agricultor com produtos cadastrados.', 'Não é possível excluir: o agricultor possui produtos cadastrados. Inative-o em vez de excluir.') },
      },
    },
    '/api/agricultores/{id}/status': {
      patch: {
        tags: ['Agricultores'], summary: 'Alterna entre ativo e inativo', security: seguro, parameters: [idParam],
        responses: { 200: { description: 'Agricultor com a nova situação.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Agricultor' } } } }, 401: resp401, 404: resp404('Agricultor') },
      },
    },
    '/api/produtos': {
      get: {
        tags: ['Produtos'], summary: 'Lista produtos', security: seguro,
        parameters: [{ name: 'busca', in: 'query', schema: { type: 'string' }, description: 'Filtra por nome ou categoria.' }],
        responses: { 200: { description: 'Lista de produtos.', content: { 'application/json': { schema: { type: 'object', properties: { total: { type: 'integer' }, dados: { type: 'array', items: { $ref: '#/components/schemas/Produto' } } } } } } }, 401: resp401 },
      },
      post: {
        tags: ['Produtos'], summary: 'Cadastra um produto', security: seguro,
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/ProdutoEntrada' } } } },
        responses: {
          201: { description: 'Produto criado.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Produto' } } } },
          400: erro('Campos obrigatórios ausentes ou agricultor inexistente.', 'Nome, categoria, tipo de venda, preço e agricultor são obrigatórios.'),
          401: resp401,
        },
      },
    },
    '/api/produtos/options': {
      get: {
        tags: ['Produtos'], summary: 'Lista simplificada de produtos ativos', description: 'Usada para preencher a lista de produtos ao registrar uma venda.', security: seguro,
        responses: { 200: { description: 'Produtos ativos.', content: { 'application/json': { example: [{ id: 1, nome: 'Tomate cereja', precoUnitario: 12, tipoVenda: 'kg', estoque: 30 }] } } }, 401: resp401 },
      },
    },
    '/api/produtos/{id}': {
      get: {
        tags: ['Produtos'], summary: 'Busca um produto pelo id', security: seguro, parameters: [idParam],
        responses: { 200: { description: 'Produto encontrado.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Produto' } } } }, 401: resp401, 404: resp404('Produto') },
      },
      put: {
        tags: ['Produtos'], summary: 'Atualiza os dados de um produto', description: 'Campos não enviados permanecem como estavam.', security: seguro, parameters: [idParam],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/ProdutoEntrada' } } } },
        responses: { 200: { description: 'Produto atualizado.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Produto' } } } }, 400: erro('Agricultor inexistente.', 'Agricultor responsável não encontrado.'), 401: resp401, 404: resp404('Produto') },
      },
      delete: {
        tags: ['Produtos'], summary: 'Exclui um produto', description: 'Só é permitido se o produto não tiver vendas registradas, para preservar o histórico. Caso tenha, use `PATCH /api/produtos/{id}/status` para desativá-lo.', security: seguro, parameters: [idParam],
        responses: { 204: { description: 'Produto excluído (sem corpo na resposta).' }, 401: resp401, 404: resp404('Produto'), 409: erro('Produto com vendas registradas.', 'Não é possível excluir: o produto possui vendas registradas. Desative-o em vez de excluir.') },
      },
    },
    '/api/produtos/{id}/status': {
      patch: {
        tags: ['Produtos'], summary: 'Alterna entre ativo e inativo', security: seguro, parameters: [idParam],
        responses: { 200: { description: 'Produto com a nova situação.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Produto' } } } }, 401: resp401, 404: resp404('Produto') },
      },
    },
    '/api/vendas': {
      get: {
        tags: ['Vendas'], summary: 'Lista vendas', security: seguro,
        parameters: [
          { name: 'busca', in: 'query', schema: { type: 'string' }, description: 'Filtra por nome do cliente ou do produto.' },
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['concluida', 'pendente', 'cancelada'] }, description: 'Filtra por situação.' },
        ],
        responses: { 200: { description: 'Lista de vendas.', content: { 'application/json': { schema: { type: 'object', properties: { total: { type: 'integer' }, dados: { type: 'array', items: { $ref: '#/components/schemas/Venda' } } } } } } }, 401: resp401 },
      },
      post: {
        tags: ['Vendas'], summary: 'Registra uma venda', description: 'Calcula o valor final e baixa o estoque do produto (exceto se a venda for criada como cancelada).', security: seguro,
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/VendaEntrada' } } } },
        responses: {
          201: { description: 'Venda registrada.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Venda' } } } },
          400: erro('Dados inválidos, produto inexistente ou estoque insuficiente.', 'Estoque insuficiente. Disponível: 2 kg.'),
          401: resp401,
        },
      },
    },
    '/api/vendas/{id}': {
      get: {
        tags: ['Vendas'], summary: 'Busca uma venda pelo id', security: seguro, parameters: [idParam],
        responses: { 200: { description: 'Venda encontrada.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Venda' } } } }, 401: resp401, 404: resp404('Venda') },
      },
    },
    '/api/vendas/{id}/status': {
      patch: {
        tags: ['Vendas'], summary: 'Altera a situação de uma venda', description: 'Cancelar devolve a quantidade ao estoque; reativar uma venda cancelada baixa o estoque novamente. Vendas não são excluídas: o cancelamento preserva o histórico financeiro.', security: seguro, parameters: [idParam],
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['status'], properties: { status: { type: 'string', enum: ['concluida', 'pendente', 'cancelada'] } } }, example: { status: 'cancelada' } } } },
        responses: { 200: { description: 'Venda atualizada.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Venda' } } } }, 400: erro('Status inválido.', 'Status inválido.'), 401: resp401, 404: resp404('Venda') },
      },
    },
    '/api/dashboard': {
      get: {
        tags: ['Dashboard'], summary: 'Indicadores gerais da feira', security: seguro,
        responses: {
          200: {
            description: 'Resumo com contagens, faturamento do mês e as 10 últimas vendas.',
            content: { 'application/json': { example: { agricultoresAtivos: 4, novosEsteMes: 0, produtosAtivos: 4, produtosEstoqueBaixo: 1, vendasHoje: 0, vendasPendentes: 1, faturamentoMes: 0, totalVendas: 4, ultimasVendas: [] } } },
          },
          401: resp401,
        },
      },
    },
  },
};
