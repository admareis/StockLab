# StockLab 1.5

Sistema educacional de gestão simplificada de estoque para comércio de bairro. Evolução do projeto legado 1.4 no SENAI — Projetos de Software.

## Execução
- Requisitos: navegador moderno com JavaScript habilitado; VS Code opcional.
- Clone `https://github.com/admareis/StockLab.git` ou baixe o ZIP pelo GitHub.
- Extraia e mantenha `index.html`, `styles.css` e `app.js` na mesma pasta.
- Abra `index.html` ou execute `python -m http.server 8000` na pasta (Python necessário para esta alternativa) e acesse `http://localhost:8000`. Live Server também é uma opção.
- Contas fictícias: `adminstocklab` / `1234` e `funcionario` / `1234`.

## Funcionalidades
- Dashboard com saldo dos produtos ativos, alertas e movimentações recentes; valor financeiro exclusivo do administrador.
- Catálogo, busca e filtro, cadastro/edição e desativação/reativação pelo administrador; exportação CSV do catálogo filtrado.
- Categorias dinâmicas: criar, renomear, desativar e reativar (admin); nomes duplicados bloqueados.
- Entradas e saídas, validação do saldo, identificação do responsável; estoque inicial e ajustes de quantidade geram histórico automático.
- Meu perfil para os dois usuários; sessão mantida durante recarga da página.

## Estrutura
`index.html`: interface e formulários. `styles.css`: layout e estilos. `app.js`: regras, eventos, permissões, estado e persistência.

## Armazenamento e arquitetura
Tudo roda no navegador. `localStorage`, chave `stocklab.demo.v14`, armazena products, categories e movements. `sessionStorage`, chave `stocklab.session`, guarda o username. Não altere a chave de dados nem limpe o armazenamento sem backup. Veja `Arquitetura_StockLab.png` e a documentação técnica.

## Limitações e solução de problemas
Login demonstrativo, senhas fixas no código, sem servidor ou segurança real. Dados não sincronizados entre dispositivos; CSV não constitui backup completo. Busca sensível a maiúsculas; SKU único ainda pendente. Caso a interface falhe, confira arquivos, console F12 e recarregue sem cache. Não utilize informações reais.

## Documentação e autoria
Documentação técnica, manual, relatório de evolução e CHANGELOG acompanham a entrega. Equipe/integrantes: [preencher]. Cartões e commits: [vincular no Trello]. Revisão estática em 07/12/2026; demonstração final a confirmar pela equipe.
