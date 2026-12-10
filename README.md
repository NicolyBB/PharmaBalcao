# PharmaBalcão

Sistema de gerenciamento de farmácia e loja online desenvolvido em Java (arquitetura **MVC + DAO** com **JDBC**) integrado ao banco de dados **Oracle** e interface web local multiplataforma.

## Estrutura do Projeto

- `Main.java` — Ponto de entrada da aplicação. Inicia o servidor HTTP local (`http://localhost:8080/ponte.html`), serve os arquivos estáticos da pasta `web/` e roteia as requisições da API (`/api/local`) para os controladores MVC.
- `Controller/` — Camada de controle (`ClienteController`, `MedicamentoController`, `CarrinhoController` e `VendaController`).
- `Model/` — Entidades de domínio (`Cliente`, `Medicamento`) e regras de negócio (`ClienteService`, `MedicamentoService`, `CarrinhoService`).
- `Model/DAO/` — Persistência JDBC no Oracle (`ConexaoOracle`, `ClienteDAOOracle`, `MedicamentoDAOOracle`, `CarrinhoDAOOracle` e `VendaDAOOracle`).
- `web/` — Interface web (`index.html`, `ponte.html`, `style.css` e `app.js`).
- `sql/script_oracle.sql` — Script DDL e carga inicial das tabelas no Oracle (`TB_USUARIOS`, `TB_PRODUTOS`, `TB_CARRINHO` e `TB_VENDAS_A3`).
- `lib/ojdbc11.jar` — Driver JDBC do Oracle.
- `TesteConexaoOracle.java` — Utilitário para diagnóstico rápido da conexão com o banco.

## Configuração e Execução

1. **Banco de Dados Oracle:** execute `sql/script_oracle.sql` no seu ambiente Oracle para criar as tabelas e popular os registros iniciais.
2. **Variáveis de Ambiente:** configure `PHARMA_DB_URL`, `PHARMA_DB_USER` e `PHARMA_DB_PASSWORD` (use `.env.example` como referência)[cite: 8].
3. **Dependência JDBC:** certifique-se de que `lib/ojdbc11.jar` está configurado nas dependências do projeto na IDE.
4. **Execução:** execute `Main.java`. O servidor iniciará na porta `8080` e abrirá automaticamente `http://localhost:8080/ponte.html` no navegador.

## Funcionalidades Conectadas ao Oracle

- **Loja Online (Cliente):** busca de produtos por nome, ID, código EAN ou princípio ativo; cadastro com CPF e autenticação; sacola persistente sincronizada no banco (`TB_CARRINHO`); compra imediata ou fechamento da sacola com baixa transacional de estoque (`TB_PRODUTOS`) e registro de pedido (`TB_VENDAS_A3`).
- **Terminal do Atendente (Administrativo):**
    - *Busca & Estoque:* consulta, cadastro, edição e remoção lógica de medicamentos no Oracle.
    - *Check-in / Check-out:* busca de clientes por CPF ou nome, visualização e edição do carrinho ativo do cliente no balcão e finalização presencial com baixa de estoque e registro de venda.
    - *Pedidos Online & Reposição:* listagem das vendas registradas e monitoramento automático de produtos ativos com estoque zerado, com atalho direto para reposição.
    - *Histórico:* consulta filtrável de todas as vendas concluídas por cliente ou item.

- Contribuintes:
    - Brendon Teske
    - Manuela Rosin
    - Nicoly Benvenutti Bourdot
    - Wander Luiz Mauro de Souza
