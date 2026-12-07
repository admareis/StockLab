(() => {
  'use strict';
  const KEY = 'stocklab.demo.v14';
  // Chave de armazenamento da sessão do usuário
  const SESSION_KEY = 'stocklab.session';
    // Contas demonstrativas do sistema //
  const USERS = [
    {
      username: 'adminstocklab',
      password: '1234',
      name: 'Administrador',
      role: 'admin'
    },
    {
      username: 'funcionario',
      password: '1234',
      name: 'Funcionário',
      role: 'funcionario'
    }
  ];

  // Permissões de cada perfil//
  const PERMISSIONS = {
    admin: [
      'product:create',
      'product:edit',
      'product:toggle',
      'movement:create',
      'finance:view',
      'data:export',
      'data:reset',
      'category:manage'
    ],

    funcionario: [
      'movement:create'
    ]
  };

// Descrição das permissões exibidas na tela Meu perfil de cade usuario //
const PROFILE_PERMISSIONS = [
    {
        action: 'product:create',
        label: 'Cadastrar produtos'
    },
    {
        action: 'product:edit',
        label: 'Editar produtos e preços'
    },
    {
        action: 'product:toggle',
        label: 'Desativar e reativar produtos'
    },
    {
        action: 'movement:create',
        label: 'Registrar entradas e saídas'
    },
    {
        action: 'finance:view',
        label: 'Visualizar valor total do estoque'
    },
    {
        action: 'data:export',
        label: 'Exportar produtos em CSV'
    },
    {
    action: 'category:manage',
    label: 'Gerenciar categorias de produtos'
    }
];

  // Usuário conectado naquele momento //
  let currentUser = null;
  // Verifica se existe um usuário conectado //
  const isLogged = () => currentUser !== null;

// gerenciamento da sessão do usuário //

  // Salva a identificação do usuário na sessão
  function saveSession() {
    if (!currentUser) return;
    try {
    sessionStorage.setItem(SESSION_KEY, currentUser.username);
    } catch (error) {
    console.warn('Não foi possível salvar a sessão.', error);
    }
  }

  // Recupera o usuário conectado ao atualizar a página
  function restoreSession() {
    try {
      // Recupera o nome de usuário armazenado
      const username = sessionStorage.getItem(SESSION_KEY);
      // Procura o usuário na lista de contas demonstrativas
      currentUser = USERS.find(
        user => user.username === username
      ) || null;
      // Remove sessões inválidas
      if (!currentUser) {
      sessionStorage.removeItem(SESSION_KEY);
      }
    } catch (error) {
      currentUser = null;
      console.warn('Não foi possível recuperar a sessão.', error);
    }
  }
  // Encerra a sessão do usuário
  function clearSession() {
    // Remove o usuário conectado da memória
    currentUser = null;
    try {
    // Remove a sessão do navegador
    sessionStorage.removeItem(SESSION_KEY);
    } catch (error) {
    console.warn('Não foi possível remover a sessão.', error);
    }
  }

  // Verifica se o usuário possui determinada permissão //
  function can(action) {
  return PERMISSIONS[currentUser?.role]?.includes(action) ?? false;
  }
  // Mensagem para ações não autorizadas - para funcionarios //
  function deny() {
  notify('Você não tem permissão para realizar esta ação.');
  }
  // Exibe ou oculta funcionalidades conforme o perfil
  function applyRole() {
    // Elementos que possuem permissões no HTML
    document.querySelectorAll('[data-perm]').forEach(element => {
      element.style.display = can(element.dataset.perm)
        ? ''
        : 'none';
    });

    // Coluna de ações da tabela de produtos
    const thActions = $('th-actions');

    if (thActions) {
      thActions.style.display =
        can('product:edit') || can('product:toggle')
          ? ''
          : 'none';
    }

    // Identificação do usuário conectado
    const userProfile = $('user-profile');

    if (userProfile) {
      userProfile.textContent = currentUser
        ? currentUser.name
        : '';
    }
  }

  // Categorias originais do StockLab

const initialCategories = () => [
    {
        id: 1,
        name: 'Informática',
        active: true
    },
    {
        id: 2,
        name: 'Escritório',
        active: true
    },
    {
        id: 3,
        name: 'Acessórios',
        active: true
    }
];

  const initialData = () => ({
    // Categorias iniciais
    categories: initialCategories(),
    products: [
      {id:1,name:'Notebook Slim 14',sku:'INF-101',category:'Informática',price:2899.90,stock:7},
      {id:2,name:'Mouse sem fio Pro',sku:'ACE-202',category:'Acessórios',price:89.90,stock:3},
      {id:3,name:'Teclado compacto',sku:'ACE-203',category:'Acessórios',price:159.90,stock:12},
      {id:4,name:'Caderno executivo A5',sku:'ESC-104',category:'Escritório',price:27.50,stock:4},
      {id:5,name:'Monitor LED 24',sku:'INF-105',category:'Informática',price:829.00,stock:2},
      {id:6,name:'Caneta gel azul',sku:'ESC-106',category:'Escritório',price:7.90,stock:28},
      {id:7,name:'Hub USB-C',sku:'ACE-207',category:'Acessórios',price:119.00,stock:5},
      {id:8,name:'Webcam Full HD',sku:'INF-108',category:'Informática',price:249.00,stock:0}
    ],
    movements: [
      {id:1,product:'Mouse sem fio Pro',type:'saida',quantity:2,note:'Venda balcão',date:'2026-11-18T10:05:00'},
      {id:2,product:'Caneta gel azul',type:'entrada',quantity:12,note:'Reposição',date:'2026-11-18T11:20:00'},
      {id:3,product:'Monitor LED 24',type:'saida',quantity:1,note:'Pedido 387',date:'2026-11-19T14:40:00'}
    ]
  });

  const $ = id => document.getElementById(id);
  const money = n => Number(n).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  const number = n => Number(n).toLocaleString('pt-BR');
  const escape = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

  // Produtos sem o campo "active" (dados antigos) são tratados como ativos // 
  const isActive = p => p.active !== false;

  let data;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    data = saved?.products && saved?.movements ? saved : initialData();
  } catch {
    data = initialData();
  }

  const persist = () => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); }
    catch { notify('O navegador não conseguiu salvar os dados localmente.'); }
  };

// migração das categorias existentes //

  function migrateCategories() {
    let changed = false;
    // Cria a estrutura caso os dados sejam da versão anterior
    if (!Array.isArray(data.categories)) {
      data.categories = initialCategories();
      changed = true;
    }
    // Verifica as categorias dos produtos já cadastrados
    data.products.forEach(product => {
      const categoryName = String(product.category || '').trim();    
      if (!categoryName) 
      return;

      const exists = data.categories.some(category =>
        category.name === categoryName
      );

      // Recupera categorias que eventualmente já existiam
      if (!exists) {
        data.categories.push({
          id: Math.max(0,...data.categories.map(c => c.id)) + 1,         
          name: categoryName,
          active: true
        });
        changed = true;
      }
    });

    // Salva somente quando houver alterações
    if (changed) {
      persist();
    }
  }

  let currentTab = 'inicio';
  let notificationTimer;

  function notify(message) {
    const el = $('toast');
    el.textContent = message;
    el.classList.add('visible');
    clearTimeout(notificationTimer);
    notificationTimer = setTimeout(() => el.classList.remove('visible'), 3500);
  }


  // Controla a navegação entre as telas do sistema

  function tab(name) {
    // Impede navegação sem um usuário conectado
    if (!isLogged()) 
    return;
    // Somente administradores podem acessar Categorias
    if (name === 'categorias' && !can('category:manage')) {
    return deny();
    }
    currentTab = name;
    // Atualiza o botão ativo no menu lateral
    for (const b of document.querySelectorAll('.nav-link')) {b.classList.toggle('active', b.dataset.tab === name);
    }
    // Exibe somente a seção selecionada
    for (const s of document.querySelectorAll('.tab-content')) {s.classList.toggle('hidden', s.id !== `tab-${name}`);
    }
    // Títulos e descrições de cada tela
    const titles = {
      inicio: [
        'Visão geral',
        'Visão geral do estoque',
        'Acompanhe os produtos, o saldo disponível e as últimas movimentações.'
      ],
      produtos: [
        'Produtos',
        'Catálogo de produtos',
        'Cadastre e mantenha as informações dos itens comercializados.'
      ],
      categorias: [
        'Categorias',
        'Gerenciamento de categorias',
        'Cadastre, altere e gerencie as categorias dos produtos.'
      ],
      movimentacoes: [
        'Movimentações',
        'Entradas e saídas',
        'Consulte o histórico de movimentações e registre novas operações.'
      ],
      perfil: [
        'Meu perfil',
        'Meu perfil',
        'Consulte suas informações e permissões de acesso.'
      ],
      sobre: [
        'Sobre o sistema',
        'Conheça o StockLab',
        'Informações para a equipe responsável pela evolução desta solução.'
      ]
    };
    // Atualiza os títulos da página
    const [crumb, title, desc] = titles[name];
    $('crumb').textContent = crumb;
    $('page-title').textContent = title;
    $('page-description').textContent = desc;

    // Esconde os botões de ações gerais na tela de perfil
    const heroActions = document.querySelector('.hero-actions');
    if (heroActions) {
    heroActions.style.display = ['perfil', 'categorias'].includes(name)
        ? 'none'
        : '';
    }
    // Atualiza as informações gerais do sistema
    render();
    // Preenche a tela quando o usuário acessa Meu perfil
    if (name === 'perfil') {
    renderProfile();
    }
    if (name === 'categorias') {
    renderCategories();
}
}
  // atualização do status do produto // 
  const status = p =>
    !isActive(p) ? ['Desativado','off']
    : p.stock === 0 ? ['Sem estoque','zero']
    : p.stock < 5 ? ['Estoque baixo','low']
    : ['Disponível','good'];

  // informações do perfil do usuario conctado// 
  function renderProfile() {
    // Verifica se existe um usuário conectado
    if (!currentUser) 
    return;
    // Identifica o nível de acesso
    const isAdmin = currentUser.role === 'admin';
    // Define o nome do perfil
    const roleName = isAdmin
      ? 'Administrador'
      : 'Funcionário';
    // Define a descrição do perfil
    const roleDescription = isAdmin
      ? 'Perfil administrativo'
      : 'Perfil operacional';
    // Gera as iniciais do nome para o avatar
    const initials = currentUser.name
      .trim()
      .split(/\s+/)
      .map(name => name.charAt(0))
      .slice(0, 2)
      .join('')
      .toUpperCase();
    // Preenche o avatar
    $('profile-avatar').textContent = initials;
    // Preenche o cabeçalho do perfil
    $('profile-title').textContent = currentUser.name;
    $('profile-description').textContent = roleDescription;
    // Preenche os campos de informações
    $('profile-name').value = currentUser.name;
    $('profile-username').value = currentUser.username;
    $('profile-role').value = roleName;
    // Permissões básicas disponíveis para ambos os usuários
    const basicPermissions = [
      {
        label: 'Consultar produtos e estoque',
        allowed: true
      },
      {
        label: 'Consultar alertas de estoque',
        allowed: true
      },
      {
        label: 'Consultar histórico de movimentações',
        allowed: true
      }
    ];
    // Verifica as permissões específicas de cada perfil
    const specificPermissions = PROFILE_PERMISSIONS.map(
      permission => ({
        label: permission.label,
        // Utiliza a função can() que já existe no sistema
        allowed: can(permission.action)
      })
    );
    // Une as permissões básicas e específicas
    const allPermissions = [
      ...basicPermissions,
      ...specificPermissions
    ];
    // Monta a lista de permissões na interface
    $('profile-permissions').innerHTML =
      allPermissions.map(permission => `
        <li class="${permission.allowed
            ? 'permission-allowed'
            : 'permission-denied'
        }">
          <span class="permission-icon">
            ${permission.allowed ? '✓' : '✕'}
          </span>

          <span class="permission-name">
            ${escape(permission.label)}
          </span>

          <span class="permission-status">
            ${permission.allowed ? 'Permitido' : 'Restrito'}
          </span>
        </li>
      `).join('');
}

  function render() {
    // Atualiza as opções de filtro
    updateCategoryFilter();
    const ativos = data.products.filter(isActive);
    $('metric-products').textContent = number(data.products.length);
    $('metric-units').textContent = number(ativos.reduce((sum,p) => sum + p.stock, 0));
    // correção dos preços do estoque: preço unitário x quantidade em estoque de cada produto ativo, depois soma //
    $('metric-value').textContent = money(ativos.reduce((sum,p) => sum + (p.price * p.stock), 0));
    $('metric-alerts').textContent = number(ativos.filter(p => p.stock < 5).length);

    const low = ativos.filter(p => p.stock < 5).sort((a,b) => a.stock - b.stock);
    $('low-stock-list').innerHTML = low.length
      ? low.map(p => `<div class="item-row"><div><div class="item-name">${escape(p.name)}</div><div class="item-sub">${escape(p.sku)} · ${escape(p.category)}</div></div><span class="qty-tag">${number(p.stock)} unidade(s)</span></div>`).join('')
      : '<div class="empty">Nenhum produto em atenção neste momento.</div>';    
    // Recupera as quatro últimas movimentações
    const latest = [...data.movements].reverse().slice(0, 4);
    // Exibe as movimentações recentes no dashboard
    $('recent-movements').innerHTML = latest.length
      ? latest.map(m => `
        <div class="item-row">
          <div class="movement-meta">
            <span class="movement-type ${
              m.type === 'saida' ? 'saida' : ''
            }">
            ${m.type === 'saida' ? '↗' : '↙'}
            </span>
            <div>
              <div class="item-name">
                ${escape(m.product)}
              </div>
              <div class="item-sub">
                ${m.type === 'saida' ? 'Saída' : 'Entrada'}
                ·
                ${new Date(m.date).toLocaleDateString('pt-BR')}
              </div>
              <div class="item-sub">
                Responsável:
                ${escape(m.responsible || 'Não identificado')}
              </div>
            </div>
          </div>
          <strong>
            ${m.type === 'saida' ? '-' : '+'}${number(m.quantity)}
          </strong>
        </div>
      `).join('')
      : `<div class="empty">
          Ainda não há movimentações registradas.
        </div>`;

    renderProducts();
    renderMovements();
    // Atualiza o gerenciamento de categorias
    renderCategories();
    applyRole(); //Atualiza os elementos conforme o perfil conectado//
  }

  function filtered() {
    const query = $('search-input').value.trim();
    const cat = $('category-filter').value;
    return data.products.filter(p =>
      (!cat || p.category === cat) &&
      (!query || p.name.includes(query) || p.sku.includes(query))
    );
  }

  //botões Editar, Desativar e Reativar aparecem somente para o administrador //
  function renderProducts() {
    const products = filtered();
    // Verifica as permissões do usuário//
    const canEdit = can('product:edit');
    const canToggle = can('product:toggle');
    // Define a quantidade de colunas da tabela
    const cols = (canEdit || canToggle) ? 6 : 5;
    $('table-summary').textContent =
      `Exibindo ${products.length} de ${data.products.length} produto(s)`;
    $('product-table').innerHTML = products.length
      ? products.map(p => {
          const [s, c] = status(p);
          const ativo = isActive(p);
          // Botões disponíveis somente para usuários autorizados
          const actions = (canEdit || canToggle)
            ? `<td>
                <div class="table-actions">
                  ${canEdit
                    ? `<button type="button" data-edit="${p.id}">
                        Editar
                      </button>`
                    : ''
                  }
                  ${canToggle
                    ? `<button
                        type="button"
                        class="${ativo ? 'danger' : ''}"
                        data-toggle="${p.id}">
                        ${ativo ? 'Desativar' : 'Reativar'}
                      </button>`
                    : ''
                  }
                </div>
              </td>`
            : '';

          // Montagem da linha do produto
          return `
            <tr>
              <td>
                <strong>${escape(p.name)}</strong>
                <small>${escape(p.sku)}</small>
              </td>
              <td>${escape(p.category)}</td>
              <td>${money(p.price)}</td>
              <td>${number(p.stock)}</td>
              <td>
                <span class="state-badge ${c}">
                  ${s}
                </span>
              </td>
              ${actions}
            </tr>
          `;
        }).join('')
      : `<tr>
          <td colspan="${cols}"
              style="text-align:center;padding:35px">
            Nenhum produto encontrado.
          </td>
        </tr>`;
  }

// alteração do layout da tabela de movimentações, adicionando a coluna "Responsável" e ajustando a exibição das informações //
  function renderMovements() {
    $('movement-table').innerHTML = data.movements.length
        ? [...data.movements].reverse().map(m => `
              <tr>
                <!-- Data e horário -->
                <td>
                  ${new Date(m.date).toLocaleString('pt-BR')}
                </td>
                <!-- Nome do produto -->
                <td>
                  <strong>${escape(m.product)}</strong>
                </td>
                <!-- Tipo de movimentação -->
                <td>
                  <span class="state-badge ${m.type === 'entrada' ? 'good' : 'low'
                  }">
                    ${m.type === 'entrada'
                        ? 'Entrada'
                        : 'Saída'
                    }
                  </span>
                </td>
                <!-- Quantidade movimentada -->
                <td>
                  ${number(m.quantity)}
                </td>
                <!-- Responsável pela movimentação -->
                <td>
                  ${escape(m.responsible || 'Não identificado')} <!-- movimentações antigas -->
                </td>
                <!-- Observação -->
                <td>
                  ${escape(m.note || '—')}
                </td>
              </tr>
            `).join('')
        : `<tr>
            <td colspan="6"> <!-- Ajuste do colspan para 6 colunas -->
              Nenhuma movimentação registrada.
            </td>
          </tr>`;
}
// Verifica se a categoria está ativa
  const isCategoryActive = category =>
  category.active !== false;
  // Retorna somente as categorias ativas
  function getActiveCategories() {
  return data.categories.filter(isCategoryActive);
}
// Padroniza nomes para evitar duplicidades
  function normalizeCategoryName(name) {
    return String(name)
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}
 //exibe as categorias cadastradas na tela de gerenciamento, com a contagem de produtos vinculados a cada categoria e os botões de edição e ativação/desativação //

  function renderCategories() {
    // Impede a consulta da tela administrativa
    if (!can('category:manage')) {
      $('categories-table').innerHTML = '';
      $('categories-summary').textContent = '';
      $('category-total').textContent = '0';
      $('category-active').textContent = '0';
      $('category-inactive').textContent = '0';
    return;
    }

    const categories = [...data.categories].sort(
      (a, b) => a.name.localeCompare(b.name, 'pt-BR')
    );

    const active = categories.filter(isCategoryActive);

    // Atualiza os indicadores
    $('category-total').textContent = number(categories.length); 
    $('category-active').textContent = number(active.length);
    $('category-inactive').textContent = number(categories.length - active.length);
    // Monta a tabela
    $('categories-table').innerHTML = categories.length
      ? categories.map(category => {
          const ativo = isCategoryActive(category);
          // Conta todos os produtos vinculados à categoria
          const totalProducts = data.products.filter(
            p => p.category === category.name).length;
          return `
            <tr>
              <td>
                <strong>
                  ${escape(category.name)}
                </strong>
              </td>

              <td>
                ${number(totalProducts)}
              </td>

              <td>
                <span class="state-badge ${ativo ? 'good' : 'off'}">
                  ${ativo ? 'Ativa' : 'Desativada'}
                </span>
              </td>

              <td>
                <div class="table-actions">
                  <button type="button"data-category-edit="${category.id}">
                    Editar
                  </button>

                  <button type="button"class="${ativo ? 'danger' : ''}" data-category-toggle="${category.id}">
                    ${ativo ? 'Desativar' : 'Reativar'}
                  </button>

                </div>
              </td>
            </tr>
          `;

        }).join('')
      : `

        <tr>
          <td colspan="4" style="text-align:center;padding:35px">
            Nenhuma categoria cadastrada.
          </td>
        </tr>
      `;

    // Resumo da tabela
    $('categories-summary').textContent =
      `${categories.length} categoria(s) cadastrada(s)`;
  }


  // função para abrir o formulário de cadastro ou edição de categoria//
  function openCategory(id) {
    // Verifica a autorização
    if (!can('category:manage')) {
    return deny();
    }
    // Limpa o formulário
    $('category-form').reset();
    $('category-error').textContent = '';
    // Procura uma categoria existente
    const category = data.categories.find(c => c.id === id);
    // Define o título do formulário
    $('category-dialog-title').textContent = category
      ? 'Editar categoria'
      : 'Nova categoria';
    // Preenche os dados quando for uma edição
    $('category-id').value = category?.id ?? '';
    $('category-name').value = category?.name ?? '';
    // Abre o formulário
    $('category-dialog').showModal();
    $('category-name').focus();
  }

// cadastra ou atualiza uma categoria // 
  function saveCategory(event) {
    event.preventDefault();
    // Somente o administrador pode salvar
    if (!can('category:manage')) {
    return deny();
    }

    const id = Number($('category-id').value);

    const name = $('category-name')
      .value.trim()
      .replace(/\s+/g, ' ');

    const error = $('category-error');

    error.textContent = '';

    // Validação do nome
    if (name.length < 2 || name.length > 50) {
    error.textContent =
        'Informe um nome entre 2 e 50 caracteres.';
    return;
    }

    // Impede categorias duplicadas
    const duplicate = data.categories.some(category =>
      category.id !== id && normalizeCategoryName(category.name) === normalizeCategoryName(name)
    );

    if (duplicate) {
    error.textContent =
        'Já existe uma categoria com esse nome.';
    return;
    }

    // EDIÇÃO DE CATEGORIA
    if (id) {
      const category = data.categories.find(
        c => c.id === id
      );

      if (!category) {
        error.textContent =
          'Categoria não encontrada.';
      return;
      }

      // Guarda o nome anterior
      const oldName = category.name;

      // Guarda o filtro selecionado
      const selectedFilter = $('category-filter').value;

      // Atualiza o nome da categoria
      category.name = name;

      // Atualiza todos os produtos vinculados
      data.products.forEach(product => {
        if (product.category === oldName) {
          product.category = name;
        }
      });

      // Atualiza o filtro caso a categoria renomeada estivesse selecionada
      updateCategoryFilter();
      if (selectedFilter === oldName) {
        $('category-filter').value = name;
      }
    }

    // CADASTRO DE NOVA CATEGORIA

    else {
      data.categories.push({
        id: Math.max( 0,...data.categories.map(c => c.id)) + 1,
        name: name,
        active: true
      });
    }
    // Salva os dados
    persist();
    // Atualiza as informações do sistema
    render();
    // Fecha o formulário
    $('category-dialog').close();
    // Mensagem de confirmação
    notify(
      id
        ? 'Categoria atualizada com sucesso.'
        : 'Categoria cadastrada com sucesso.'
    );
  }

  
  function openProduct(id) {
    // Verifica as permissões
    if (!can(id ? 'product:edit' : 'product:create')) {
    return deny();
    }
    // Localiza o produto durante a edição
    const p = data.products.find(x => x.id === id);
    if (id && !p) {
      notify('Produto não encontrado.');
    return;
    }
    // Impede novo cadastro sem categorias disponíveis
    if (!id && !getActiveCategories().length) {
      notify('Cadastre ou reative uma categoria antes de cadastrar produtos.');
      return;
    }

    // Limpa o formulário
    $('product-form').reset();
    // Preenche as informações
    $('product-dialog-title').textContent = p ? 'Editar produto' : 'Novo produto';
    $('product-id').value = p?.id ?? '';
    $('input-name').value = p?.name ?? '';
    $('input-sku').value =  p?.sku ?? '';
    // carrega as categorias dinamicamente
    updateProductCategories(p?.category ?? '');
    $('input-price').value = p?.price ?? '';
    $('input-stock').value = p?.stock ?? '';
    // Abre o formulário
    $('product-dialog').showModal();
  }

// registro automatico de movimentações // 

    function registerAutomaticMovement(product, type, quantity, note) {
    // Impede movimentações sem usuário conectado
    if (!currentUser) 
      return;
    // Valida a quantidade
    if (!Number.isInteger(quantity) || quantity <= 0) {
        return;
    }

    // Registra a operação no histórico
    data.movements.push({
        id: Math.max(0,...data.movements.map(m => m.id))+ 1,
        product: product.name,
        type: type,
        quantity: quantity,
        note: note,
        // Identificação do responsável
        responsible: currentUser.name,
        username: currentUser.username,
        role: currentUser.role,
        // Data e horário da operação
        date: new Date().toISOString()
    });
}

// cadastro e edição de produtos//

    function saveProduct(event) {
    event.preventDefault();
    const id = Number($('product-id').value);

    // Impede que funcionários cadastrem ou editem produtos
    if (!can(id ? 'product:edit' : 'product:create')) {
      return deny();
    }

    // Recupera os dados do formulário

    const name = $('input-name').value.trim(),
          sku = $('input-sku').value.trim(),
          category = $('input-category').value,
          price = Number($('input-price').value),
          stock = Number($('input-stock').value);

    // Validação dos campos
      if (!name || !sku || !category || !Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0 ) {
      notify('Revise os campos do produto.');
      return;
    }

    // valida categoria// 

    const selectedCategory = data.categories.find(c => c.name === category);
    const existingProduct = data.products.find(p => p.id === id );

    // Verifica se a categoria existe

    if (!selectedCategory) {
      notify('Selecione uma categoria válida.');
      return;
    }

    // Permite manter a categoria desativada original
    const keepingCategory = id && existingProduct && existingProduct.category === category;

    // Impede novas associações a categorias desativadas
    if (!isCategoryActive(selectedCategory) && !keepingCategory) {
      notify(
        'Esta categoria está desativada. Selecione uma categoria ativa.'
      );
      return;
    }

    // edição de produto existente //
    if (id) {
      const p = existingProduct;
      if (!p) {
        notify('Produto não encontrado.');
        return;
      }

      // Guarda a quantidade anterior à edição
      const previousStock = p.stock;

      // Calcula a diferença entre o novo estoque e o estoque anterior//
      const difference = stock - previousStock;

      // Atualiza as informações do produto
      p.name = name;
      p.sku = sku;
      p.category = category;
      p.price = price;
      p.stock = stock;

      // Se o estoque aumentou, registra uma entrada//

      if (difference > 0) {
        registerAutomaticMovement(
          p,
          'entrada',
          difference,
          `Ajuste manual de estoque: ${previousStock} → ${stock} unidades.`
        );
      }

      // Se o estoque diminuiu, registra uma saída
      else if (difference < 0) {
        registerAutomaticMovement(
          p,
          'saida',
          Math.abs(difference),
          `Ajuste manual de estoque: ${previousStock} → ${stock} unidades.`
        );
      }

      // Se a quantidade permaneceu igual, nenhuma movimentação será registrada.
    }
      // cadastro de novo produto // 
      else {
      const newProduct = {
        id: Math.max(0,...data.products.map(p => p.id)) + 1,
        name,
        sku,
        category,
        price,
        stock,
        active: true
      };

      // Adiciona o produto ao catálogo
      data.products.push(newProduct);

      // Registra a quantidade inicial como entrada
      if (stock > 0) {
        registerAutomaticMovement(
          newProduct,
          'entrada',
          stock,
          'Estoque inicial no cadastro do produto.'
        );
      }
    }

   // salvamento e atualização do sistema // 

  // Salva o produto e a movimentação no localStorage
    persist();
    // Atualiza o dashboard, produtos, categorias e movimentações
    render();
    // Fecha o formulário
    $('product-dialog').close();
    // Exibe a mensagem de confirmação
    notify(
      id
        ? 'Produto atualizado.'
        : 'Produto cadastrado.'
    );
  }


  // implantação e correção do botão de ativação/desativação do produto, sempre pedindo confirmação antes // 
  function toggleProduct(id) {
    // Somente o administrador pode ativar ou desativar //
    if (!can('product:toggle')) {
    return deny();
    }
    const p = data.products.find(x => x.id === id);
    if (!p) return;
    const estavaDesativado = !isActive(p);
    const msg = estavaDesativado
      ? `Deseja reativar o produto "${p.name}"?`
      : `Deseja desativar o produto "${p.name}"? Ele ficará com o status "Desativado".`;
    if (!confirm(msg)) return;
    p.active = estavaDesativado; // estava desativado -> vira ativo; estava ativo -> vira desativado //
    persist();
    render();
    notify(estavaDesativado ? 'Produto reativado.' : 'Produto desativado.');
  }

// desativa ou reativa uma categoria // 

  function toggleCategory(id) {
    // Verifica a autorização
    if (!can('category:manage')) {
    return deny();
    }
    // Localiza a categoria
    const category = data.categories.find(c => c.id === id);
    if (!category) 
    return;

    // Verifica o estado atual
    const estavaDesativada = !isCategoryActive(category);

    // Conta os produtos vinculados
    const totalProducts = data.products.filter(p => p.category === category.name).length;

    // Define a mensagem de confirmação
    const message = estavaDesativada
      ? `Deseja reativar a categoria "${category.name}"?`
      : `Deseja desativar a categoria "${category.name}"?
      Ela possui ${totalProducts} produto(s) vinculado(s).
      Os produtos existentes serão preservados, mas a categoria não poderá ser utilizada em novos cadastros.`;

    // Solicita confirmação
    if (!confirm(message)) {
      return;
    }

    // Atualiza o estado da categoria
    category.active = estavaDesativada;

    // Salva e atualiza o sistema
    persist();
    render();
    // Mensagem de confirmação
    notify(
      estavaDesativada
        ? 'Categoria reativada com sucesso.'
        : 'Categoria desativada com sucesso.'
    );
  }

// atualiza as categorias do formulario, permite que produtos antigos continuem associados a categorias desativadas, mas impede que essas categorias apareçam no cadastro de novos produtos//

  function updateProductCategories(currentCategory = '') {
    const select = $('input-category');
    // Recupera somente as categorias ativas
    const categories = getActiveCategories().sort(
      (a, b) => a.name.localeCompare(b.name, 'pt-BR')
    ); 

    // Cria a opção inicial
    select.innerHTML = `
      <option value="">
        Selecione uma categoria
      </option>
    `;

    // Adiciona as categorias disponíveis
    categories.forEach(category => {
      const option = document.createElement('option');
      option.value = category.name;
      option.textContent = category.name;
      select.appendChild(option);
    });

    // Verifica se o produto já pertence a uma categoria que foi desativada
    if (currentCategory && !categories.some(c => c.name === currentCategory)) {
      const option = document.createElement('option');
      option.value = currentCategory;
      option.textContent =
        `${currentCategory} (Desativada)`;
      select.appendChild(option);
    }
    // Seleciona a categoria atual durante a edição
    select.value = currentCategory || '';
  }

// atualiza o filtro de categorias na tela de produtos//
  function updateCategoryFilter() {
    const select = $('category-filter');
    // Preserva o filtro selecionado
    const currentValue = select.value;
    // Ordena as categorias
    const categories = [...data.categories].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    // Opção padrão
    select.innerHTML = `
      <option value="">
        Todas as categorias
      </option>
    `;

    // Adiciona todas as categorias ao filtro
    categories.forEach(category => {
      const option = document.createElement('option');
      option.value = category.name;
      option.textContent = isCategoryActive(category)
        ? category.name
        : `${category.name} (Desativada)`;
      select.appendChild(option);
    });

    // Mantém a seleção quando ainda existir
    if (categories.some(c => c.name === currentValue)) {
      select.value = currentValue;
    } else {
      select.value = '';
    }
  }

  function openMovement() {
    // Administradores e funcionários podem movimentar //
    if (!can('movement:create')) {
    return deny();
    }
    const ativos = data.products.filter(isActive);
    if (!ativos.length) {
      notify('Cadastre ou reative um produto antes de movimentar.');
      return;
    }
    $('movement-form').reset();
    $('move-product').innerHTML = ativos.map(p => `<option value="${p.id}">${escape(p.name)} · ${escape(p.sku)}</option>`).join('');
    $('movement-dialog').showModal();
  }

  function saveMovement(event) {
    event.preventDefault();
    // Verifica a autorização para movimentar o estoque // 
    if (!can('movement:create')) {
    return deny();
    }
    const id = Number($('move-product').value),
          type = $('move-type').value,
          quantity = Number($('move-quantity').value),
          note = $('move-note').value.trim(),
          p = data.products.find(x => x.id === id);
    // garante que somente produtos ativos possam ser movimentados, e que a quantidade seja válida //
    if (!p ||!isActive(p) ||!['entrada', 'saida'].includes(type) ||!Number.isInteger(quantity) ||quantity < 1) {
      notify('Verifique os dados da movimentação.');
      return;
    }
    if (type === 'saida' && quantity > p.stock) {
      notify('A quantidade solicitada supera o estoque disponível.');
      return;
    }

    if (type === 'entrada') p.stock += quantity;
    else p.stock -= quantity;
    data.movements.push({
      id: Math.max(0, ...data.movements.map(m => m.id)) + 1,
      product: p.name, type, quantity, note,
      // Identificação do responsável pela movimentação
      responsible: currentUser.name,
      username: currentUser.username,
      role: currentUser.role,
      date: new Date().toISOString()
    });
    persist();
    render();
    $('movement-dialog').close();
    notify('Movimentação registrada com sucesso.');
  }

  function exportCsv() {
    // Somente o administrador pode exportar //
    if (!can('data:export')) {
    return deny();
    }
    const header = ['Código','Nome','Categoria','Preço','Estoque'];
    const lines = filtered().map(p => [p.sku, p.name, p.category, p.price, p.stock]);
    const csv = [header, ...lines].map(a => a.map(value => '"' + String(value).replace(/"/g,'""') + '"').join(';')).join('\r\n');
    const blob = new Blob(['\ufeff' + csv], {type: 'text/csv;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'stocklab-produtos.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 500);
    notify('Exportação concluída.');
  }

  document.querySelectorAll('.nav-link').forEach(b => b.addEventListener('click', () => tab(b.dataset.tab)));
  document.querySelectorAll('[data-open-tab]').forEach(b => b.addEventListener('click', () => tab(b.dataset.openTab)));
  document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => $(b.dataset.close).close()));

  $('add-btn').addEventListener('click', () => openProduct());
  $('product-form').addEventListener('submit', saveProduct);

  $('product-table').addEventListener('click', e => {
    const edit = e.target.closest('[data-edit]'),
          toggle = e.target.closest('[data-toggle]');
    if (edit) openProduct(Number(edit.dataset.edit));
    if (toggle) toggleProduct(Number(toggle.dataset.toggle));
  });

  $('search-input').addEventListener('input', renderProducts);
  $('category-filter').addEventListener('change', renderProducts);
  $('move-btn').addEventListener('click', openMovement);
  $('movement-form').addEventListener('submit', saveMovement);
  $('export-btn').addEventListener('click', exportCsv);

  // gerenciametno de categorias //
  // Botão Nova categoria
  $('add-category-btn').addEventListener('click', () => { 
    openCategory();
  });
  // Salvar categoria
  $('category-form').addEventListener('submit', saveCategory);
  // Botões da tabela de categorias
  $('categories-table').addEventListener('click', event => {
    const edit = event.target.closest('[data-category-edit]');
    const toggle = event.target.closest('[data-category-toggle]');

    // Editar categoria
    if (edit) {
      openCategory(
        Number(edit.dataset.categoryEdit)
      );
    }
    // Desativar ou reativar categoria
    if (toggle) {
      toggleCategory(
        Number(toggle.dataset.categoryToggle)
      );
    }
  });

  $('reset-btn')?.addEventListener('click', () => {
    if (!can('data:reset')) {
    return deny();
    }
    if (confirm('Restaurar os dados iniciais da demonstração? As alterações feitas neste navegador serão perdidas.')) {
      data = initialData();
      persist();
      $('search-input').value = '';
      $('category-filter').value = '';
      render();
      notify('Dados da demonstração restaurados.');
    }
  });

  // tela de login simples mantendo a mesma paleta de cores do sistema // 

  function showLogin() {
    // Evita criar duas telas de login
    if ($('login-overlay')) 
    return;

    const overlay = document.createElement('div');

    overlay.id = 'login-overlay';

    overlay.style.cssText = `
      position: fixed;
      inset: 0;
      z-index: 9999;
      background: #0D172F;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
    `;
    
    overlay.innerHTML = `
      <form id="login-form"
        style="
          background: #fff;
          padding: 32px;
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(0,0,0,.1);
          width: 100%;
          max-width: 340px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        ">

        <h2 style="margin:0;text-align:center;">
          StockLab
        </h2>

        <input
          id="login-user"
          type="text"
          placeholder="Usuário"
          required
          style="
            padding: 10px;
            border: 1px solid #ccc;
            border-radius: 6px;
          "
        >

        <input
          id="login-pass"
          type="password"
          placeholder="Senha"
          required
          style="
            padding: 10px;
            border: 1px solid #ccc;
            border-radius: 6px;
          "
        >

        <p id="login-error"
          role="alert"
          style="
            margin: 0;
            color: #dc2626;
            font-size: 14px;
            min-height: 18px;
          ">
        </p>

        <button
          type="submit"
          style="
            padding: 10px;
            border: 0;
            border-radius: 6px;
            background: #6359DB;
            color: #fff;
            cursor: pointer;
          ">
          Entrar
        </button>
      </form>
    `;

    document.body.appendChild(overlay);

    // Evento de envio do formulário //
    $('login-form').addEventListener('submit', e => {
      e.preventDefault();

      const username = $('login-user')
        .value.trim().toLowerCase();

      const password = $('login-pass').value;

      // Procura uma conta com usuário e senha correspondentes //
      const user = USERS.find(u =>
        u.username === username &&
        u.password === password
      );

      // Caso os dados estejam corretos
      if (user) {
        // Guarda o usuário conectado em memória
        currentUser = user;
        // Salva a identificação no sessionStorage
        saveSession();
        // Libera o acesso ao sistema
        guard();
        // Redireciona para o dashboard
        tab('inicio');
        // Exibe mensagem de boas-vindas
        notify(`Bem-vindo(a), ${user.name}!`);

      } else {
        // Mensagem para credenciais inválidas
        $('login-error').textContent = 'Usuário ou senha inválidos.';
        $('login-pass').value = '';
        $('login-pass').focus();
      }
    });
    $('login-user').focus();
}

// botão de sair //

  function showLogout() {
    // Evita criar dois botões
    if ($('logout-btn')) 
    return;

    const btn = document.createElement('button');

    btn.id = 'logout-btn';
    btn.type = 'button';
    btn.textContent = 'Sair';

    btn.style.cssText = `
      padding: 8px 14px;
      border: 0;
      border-radius: 6px;
      background: #374151;
      color: #fff;
      cursor: pointer;
    `;

    // Encerra o acesso do usuário
    btn.addEventListener('click', () => {
      // Fecha formulários que estejam abertos
      document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
      // Encerra a sessão e remove o usuário conectado
      clearSession();
      // Retorna para a tela de login
      guard();
      // Atualiza as permissões
      render();
    });
    // Adiciona o botão ao cabeçalho
    document.querySelector('.top-right').appendChild(btn);
  }

// controle de acesso // 

  function guard() {
    const layout = document.querySelector('.layout');
    // Caso exista um usuário conectado
    if (isLogged()) {
      // Remove a tela de login
      $('login-overlay')?.remove();
      // Libera a interação com o sistema
      if (layout) {
      layout.inert = false;
      }
      // Mostra o botão de sair
      showLogout();
      // Aplica as permissões do usuário
      applyRole();
    } else {
      // Remove o botão de sair
      $('logout-btn')?.remove();
      // Bloqueia a interação com o sistema
      if (layout) {
      layout.inert = true;
      }
      // Limpa a identificação do perfil
      applyRole();
      // Apresenta novamente a tela de login
      showLogin();
    }
  }

  // Inicialização do sistema

  // Atualiza os dados antigos para a nova estrutura
  migrateCategories();
  // Recupera a sessão, caso exista
  restoreSession();
  // Verifica se o usuário está conectado
  guard();
  // Inicializa a tela do sistema
if (isLogged()) {
  tab('inicio');
} else {
  render();
}
})();