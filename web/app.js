"use strict";

const pagina = document.querySelector("#pagina");
const acoes = document.querySelector("#acoes");
const submarca = document.querySelector("#submarca");
const modal = document.querySelector("#modal");
const conteudoModal = document.querySelector("#modal-conteudo");
const anuncio = document.querySelector("#anuncio");
const formato = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const abas = [
    ["Busca & Estoque", "busca"], ["Check-in / Check-out", "carrinho"],
    ["Pedidos Online", "pacote"], ["Histórico", "historico"], ["Configurações", "ajustes"]
];

const estado = {
    tela: "inicio",
    aba: 0,
    cliente: "",
    nomeCliente: "",
    atendente: "",
    consulta: "",
    estoque: "",
    configuracoesAbertas: false,
    produtos: [],
    sacola: new Map(),
    sacolaConvidado: new Map(),
    entrega: "balcao",
    observacao: "",
    versao: 0,
    statusMensagem: "",
    statusErro: false,
    avisoTimer: null,
    itemCompraImediata: null,
    clientesBalcao: [],
    clienteCheckin: null,
    carrinhoCheckin: [],
    produtosCheckin: [],
    qtdAddCheckin: 1,
    itensZerados: [],
    configLoja: {
        nome: "PharmaBalcão",
        freteGratis: 80,
        exibirPrecos: true,
        aceitarPedidos: true,
        corPrimaria: "#059669",
        corDestaque: "#2563eb"
    }
};

const pendencias = new Map();
let sequencia = 0;

const escapar = valor => String(valor ?? "").replace(/[&<>"']/g, car => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[car]));
const moeda = valorCentavos => formato.format(valorCentavos / 100);
const centavos = produto => Math.round(Number(produto.preco) * 100);

// Ícones Feather; consulte LICENSE-feather.txt.
const icones = {
    busca: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>',
    carrinho: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>',
    pacote: '<path d="M21 16V8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5m-9 5v8M7.5 5.5l9 5"/>',
    historico: '<path d="M3 12a9 9 0 1 1 2.6 6.4M3 4v8h8m1-5v5l3 2"/>',
    ajustes: '<path d="M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3M1 14h6m2-6h6m2 8h6"/>',
    documento: '<path d="M6 2h9l5 5v15H6zM14 2v6h6M9 12h7m-7 4h7"/>',
    atividade: '<path d="M22 12h-4l-3 9-6-18-3 9H2"/>',
    escudo: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m9 12 2 2 4-4"/>',
    entrega: '<path d="M1 3h15v13H1zM16 8h4l3 4v4h-7"/><circle cx="5.5" cy="18" r="2.5"/><circle cx="18.5" cy="18" r="2.5"/>',
    sino: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-5 12a2 2 0 0 1-2 0"/>',
    lixeira: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m3 0-1 14H6L5 6m5 4v6m4-6v6"/>',
    impressora: '<path d="M6 9V3h12v6m0 9h3V9H3v9h3m0-4h12v7H6z"/>',
    sair: '<path d="M10 17l5-5-5-5m5 5H3m9-9h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"/>',
    local: '<path d="M21 10c0 7-9 12-9 12S3 17 3 10a9 9 0 1 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    horario: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    telefone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    cadeado: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    pessoa: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    sacola: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>'
};
const icone = nome => `<svg class="icone-feather" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${icones[nome]}</svg>`;
const botao = (texto, acao, estilo = "", atributos = "") =>
    `<button type="button" class="btn ${estilo}" data-acao="${acao}" ${atributos}>${texto}</button>`;
const campo = (rotulo, nome, tipo = "text", extra = "") =>
    `<label class="campo">${rotulo}<input name="${nome}" type="${tipo}" ${extra}></label>`;
const vazio = (texto, simbolo = "documento") =>
    `<div class="vazio estado-vazio">${icone(simbolo)}<p>${texto}</p></div>`;
const resumo = (rotulo, valor) => `<div class="total"><span>${rotulo}</span><strong>${moeda(valor)}</strong></div>`;

function normalizarProduto(raw) {
    return {
        id: String(raw.id),
        ean: raw.ean,
        nome: String(raw.nome ?? ""),
        ativo: raw.ativo,
        indicacao: raw.indicacao,
        preco: Number(raw.preco ?? 0),
        quantidade: raw.quantidade == null ? undefined : Number(raw.quantidade),
        local: raw.local,
        receita: Boolean(raw.receita)
    };
}

function responderRequisicao(id, resposta) {
    const pendente = pendencias.get(id);
    if (!pendente) return;
    clearTimeout(pendente.limite);
    pendencias.delete(id);
    if (resposta.ok) pendente.resolve(resposta.dados);
    else pendente.reject(new Error(resposta.erro || "Erro ao comunicar com o servidor."));
}

window.addEventListener("message", evento => {
    const msg = evento.data;
    if (!msg || msg.tipo !== "pharma-resposta") return;
    responderRequisicao(msg.id, msg.resposta);
});

modal.addEventListener("click", evento => {
    if (evento.target === modal) fecharModalSuave();
});

function chamar(operacao, ...argumentos) {
    if (!window.parent || window.parent === window) {
        return Promise.reject(new Error("Abra pelo Main.java para conectar ao Oracle."));
    }
    return new Promise((resolve, reject) => {
        const id = ++sequencia;
        const limite = setTimeout(() => {
            pendencias.delete(id);
            reject(new Error("A consulta demorou demais. Confira a conexão com o Oracle."));
        }, 26000);
        pendencias.set(id, { resolve, reject, limite });
        const payload = { id, operacao, argumentos };
        window.parent.postMessage({ tipo: "pharma-requisicao", payload }, "*");
    });
}

function anunciarLeitor(texto) {
    if (anuncio) anuncio.textContent = texto;
}

async function migrarSacolaConvidadoParaBanco() {
    if (!estado.cliente || !estado.sacolaConvidado.size) return;
    for (const [id, item] of estado.sacolaConvidado.entries()) {
        try {
            await chamar("adicionarCarrinho", estado.cliente, String(id), String(item.quantidade));
        } catch { }
    }
    estado.sacolaConvidado.clear();
}

async function sincronizarSacolaBanco() {
    estado.sacola.clear();
    if (!estado.cliente) {
        for (const [id, item] of estado.sacolaConvidado.entries()) {
            estado.sacola.set(id, { produto: item.produto, quantidade: item.quantidade });
        }
        atualizarSacola();
        return;
    }
    try {
        const itens = await chamar("listarCarrinho", estado.cliente);
        for (const item of itens) {
            if (item?.produto && Number(item.quantidade) > 0) {
                const prod = normalizarProduto(item.produto);
                estado.sacola.set(prod.id, { produto: prod, quantidade: Number(item.quantidade) });
            }
        }
    } catch { }
    atualizarSacola();
}

function quantidadeNaSacola(id) {
    return estado.sacola.get(String(id))?.quantidade ?? 0;
}

function quantidadeRestanteVisivel(produto) {
    const base = Number(produto.quantidade ?? 0);
    return Math.max(0, base - quantidadeNaSacola(produto.id));
}

function mostrarAviso(texto, erro = false, duracaoMs = 5000) {
    if (estado.avisoTimer) {
        clearTimeout(estado.avisoTimer);
        estado.avisoTimer = null;
    }
    estado.statusMensagem = texto;
    estado.statusErro = erro;
    const faixa = document.querySelector("#aviso-operacao");
    if (!faixa) return;
    if (!texto) {
        faixa.classList.remove("visivel");
        faixa.classList.add("saindo");
        estado.avisoTimer = setTimeout(() => {
            faixa.textContent = "";
            faixa.hidden = true;
            faixa.classList.remove("saindo");
        }, 240);
        return;
    }
    faixa.textContent = texto;
    faixa.className = erro ? "cartao erro toast-animado visivel" : "faixa toast-animado visivel";
    faixa.hidden = false;
    anunciarLeitor(texto);
    if (duracaoMs > 0) {
        estado.avisoTimer = setTimeout(() => {
            mostrarAviso("", false, 0);
        }, duracaoMs);
    }
}

function skeletonVitrine() {
    return `<div class="grade duas skeleton-grade" aria-hidden="true">
        ${[0, 1, 2, 3].map(() => `<article class="produto cartao skeleton-card">
            <div class="skeleton-linha curta"></div>
            <div class="skeleton-linha titulo"></div>
            <div class="skeleton-linha media"></div>
            <div class="skeleton-linha botao"></div>
        </article>`).join("")}
    </div>`;
}

function skeletonTabela() {
    return `<div class="skeleton-pilha" aria-hidden="true">
        ${[0, 1, 2].map(() => `<div class="cartao skeleton-card"><div class="skeleton-linha titulo"></div><div class="skeleton-linha media"></div></div>`).join("")}
    </div>`;
}

function inicio() {
    estado.atendente = "";
    submarca.textContent = "Sua farmácia de confiança";
    acoes.innerHTML = `<div class="linha">${botao(icone("sacola") + " Loja online", "loja", "azul")}${botao("Acesso do atendente", "atendente")}</div>`;
    pagina.innerHTML = `
        <section class="hero tela-animada"><div class="limite grade duas">
            <div class="pilha"><span class="tag">Aberta todos os dias · 7h às 23h</span>
            <h1>Cuidado de farmácia, com gente que conhece você</h1>
            <p>Há 18 anos no bairro, a PharmaBalcão une o atendimento humano do balcão com um sistema inteligente de estoque — o remédio certo, na hora certa, sem espera.</p>
            <div class="linha">${botao(icone("sacola") + " Comprar online", "loja", "grad")}${botao("Sou atendente", "atendente")}</div></div>
            <article class="cartao pilha"><h3>Nossa loja física</h3>
                <p class="contato-loja">${icone("local")}<a href="https://maps.app.goo.gl/Y1kEovbAmvRpCDPk8" target="_blank" rel="noopener noreferrer">Av. das Acácias, 1420 — Vila Nova, São Paulo/SP</a></p>
                <p class="contato-loja">${icone("horario")}<span>Segunda a domingo, das 7h às 23h (plantão 24h aos sábados)</span></p>
                <p class="contato-loja">${icone("telefone")}<span><a href="tel:+551140028922">(11) 4002-8922</a> · <a href="https://wa.me/5511988761122" target="_blank" rel="noopener noreferrer">WhatsApp (11) 98876-1122</a></span></p>
                <div class="metricas"><div><strong>18</strong><small>anos de bairro</small></div>
                <div><strong>4.200</strong><small>clientes ativos</small></div>
                <div><strong>30 min</strong><small>entrega média</small></div></div>
            </article>
        </div></section>
        <section class="limite secao pilha tela-animada"><h2>Por que comprar com a gente</h2><div class="grade tres">
            <article class="cartao pilha card-vantagem"><span class="icone">${icone("atividade")}</span><h3>Farmacêutico no balcão</h3><p>Orientação sobre posologia, interações e uso correto do medicamento.</p></article>
            <article class="cartao pilha card-vantagem"><span class="icone">${icone("entrega")}</span><h3>Entrega em até 1 hora</h3><p>Tele-entrega no raio de 5 km, com rastreio pelo WhatsApp da loja.</p></article>
            <article class="cartao pilha card-vantagem"><span class="icone">${icone("escudo")}</span><h3>Estoque rastreado</h3><p>Todo item tem localização na loja. Lote e validade são conferidos na venda.</p></article>
        </div></section>
        <footer class="rodape"><div class="limite entre"><div><h3>Precisa de um medicamento agora?</h3><p>Veja os produtos na nossa loja online.</p></div>${botao(icone("sacola") + " Ir para a loja", "loja", "grad")}</div></footer>`;
}

function formularioBusca(id, valor) {
    const modoEstoque = id === "busca-estoque";
    const dica = modoEstoque ? "Buscar por nome, ID ou código EAN" : "Buscar remédio, ID ou princípio ativo";
    return `<form class="busca" id="${id}"><div class="busca-campo">
        <button class="busca-enviar" type="submit" aria-label="Buscar">${icone("busca")}</button>
        <input name="consulta" type="search" aria-label="${dica}" placeholder="${dica}" value="${escapar(valor)}"></div></form>`;
}

function loja() {
    submarca.textContent = "Loja online";
    acoes.innerHTML = `<div class="linha">${formularioBusca("busca-loja", estado.consulta)}
        ${estado.cliente ? botao("Sair da conta", "sair-cliente") : botao(icone("pessoa") + " Entrar", "login")}
        ${botao(icone("sacola") + '<span id="contador">Sacola</span>', "sacola", "azul")}</div>`;
    const saudacao = estado.cliente
        ? `<p class="saudacao-cliente"><strong>Olá, ${escapar(estado.nomeCliente || estado.cliente)}</strong></p>`
        : "";
    pagina.innerHTML = `<section class="limite secao pilha vitrine tela-animada">${saudacao}
        <div class="entre"><h2>Produtos para você</h2></div>
        <div><p>Entrega em até 1 hora na região ou retirada no balcão.</p><small>Preços à vista. Medicamentos com tarja exigem receita na entrega.</small></div>
        <div id="frete" class="faixa"></div>
        <div id="aviso-operacao" class="faixa toast-animado" hidden></div>
        <div id="resultado" aria-live="polite"></div>
        <footer class="vitrine-rodape"><small>${escapar(estado.configLoja.nome)} · Dra. Helena Braga — CRF/SP 41.230</small></footer></section>`;
    atualizarSacola();
    void buscar(estado.consulta, false);
}

async function buscar(termo, modoEstoque, mostrarSkeleton = true) {
    const regiao = document.querySelector("#resultado");
    if (!regiao) return;
    const versao = ++estado.versao;
    if (mostrarSkeleton) {
        estado.produtos = [];
        regiao.innerHTML = modoEstoque ? skeletonTabela() : skeletonVitrine();
    }
    try {
        const brutos = await chamar("buscar", termo.trim() || "%");
        if (versao !== estado.versao) return;
        estado.produtos = brutos.map(normalizarProduto);
        await sincronizarSacolaBanco();
        regiao.innerHTML = estado.produtos.length
            ? (modoEstoque ? tabelaEstoque(estado.produtos) : vitrine(estado.produtos))
            : '<p class="cartao vazio">Nenhum produto encontrado.</p>';
    } catch (erro) {
        if (versao === estado.versao) regiao.innerHTML = `<p class="cartao erro">${escapar(erro.message)}</p>`;
    }
}

function disponibilidade(produto) {
    const quantidade = produto.quantidade;
    if (quantidade == null) return '<small>Disponibilidade ainda não informada</small>';
    const restante = quantidadeRestanteVisivel(produto);
    const nivel = restante === 0 ? ["Esgotado", "zerado"] : restante <= 5 ? ["Baixo", "baixo"] : ["Normal", ""];
    return `<div class="linha disponibilidade"><span class="tag ${nivel[1]}">${nivel[0]}</span>
        <small>${restante === 0 ? "Indisponível no momento" : restante + " un. disponíveis"}</small></div>`;
}

function renderCardProduto(produto) {
    const restante = quantidadeRestanteVisivel(produto);
    const bancoZerado = Number(produto.quantidade ?? 0) === 0;
    const receitaTag = produto.receita ? '<span class="tag baixo">Exige receita médica</span>' : "";
    let acaoHtml;
    if (restante === 0) {
        acaoHtml = bancoZerado
            ? botao(icone("sino") + " Avise-me quando chegar", "aviso-reposicao", "full", `data-id="${escapar(produto.id)}"`)
            : botao("Indisponível", "", "full", "disabled");
    } else {
        acaoHtml = botao("+ Adicionar à sacola", "abrir-compra-item", "prim full", `data-id="${escapar(produto.id)}"`);
    }
    return `<article class="produto cartao card-produto-animado" data-produto-id="${escapar(produto.id)}">
        <div class="linha"><span class="tag azulclaro etiqueta-produto">${escapar(produto.indicacao ?? (produto.receita ? "EXIGE RECEITA" : "MEDICAMENTO"))}</span>${receitaTag}</div>
        <div><h3>${escapar(produto.nome)}</h3>${produto.ativo ? `<small>${escapar(produto.ativo)}</small>` : ""}</div>
        <strong class="preco">${estado.configLoja.exibirPrecos ? moeda(centavos(produto)) : "Consulte no balcão"}</strong>
        <div class="card-disponibilidade">${disponibilidade(produto)}</div>
        <div class="card-acao">${acaoHtml}</div></article>`;
}

function atualizarCardNaVitrine(produtoId) {
    const produto = estado.produtos.find(p => p.id === String(produtoId));
    const card = document.querySelector(`[data-produto-id="${CSS.escape(String(produtoId))}"]`);
    if (!produto || !card) return;
    const dispEl = card.querySelector(".card-disponibilidade");
    const acaoEl = card.querySelector(".card-acao");
    if (dispEl) dispEl.innerHTML = disponibilidade(produto);
    const restante = quantidadeRestanteVisivel(produto);
    const bancoZerado = Number(produto.quantidade ?? 0) === 0;
    if (acaoEl) {
        if (restante === 0) {
            acaoEl.innerHTML = bancoZerado
                ? botao(icone("sino") + " Avise-me quando chegar", "aviso-reposicao", "full", `data-id="${escapar(produto.id)}"`)
                : botao("Indisponível", "", "full", "disabled");
        } else {
            acaoEl.innerHTML = botao("+ Adicionar à sacola", "abrir-compra-item", "prim full", `data-id="${escapar(produto.id)}"`);
        }
    }
}

function vitrine(produtos) {
    return `<div class="grade duas">${produtos.map(renderCardProduto).join("")}</div>`;
}

function tabelaEstoque(produtos) {
    return `<p class="estoque-contagem">${produtos.length} item(ns) encontrados no estoque conectado ao Oracle DB</p>
        <div class="tabela estoque-tabela tabela-rolavel tabela-estoque-mobile"><table>
        <thead><tr><th>ID / EAN</th><th>Nome do Produto / Princípio Ativo</th><th>Preço (R$)</th><th>Qtd. Estoque</th><th>Localização Exata na Loja</th><th>Ação</th></tr></thead><tbody>
        ${produtos.map(produto => `<tr><td>${escapar(produto.id)}${produto.ean ? " · " + escapar(produto.ean) : ""}</td>
        <td><strong>${escapar(produto.nome)}</strong>${produto.ativo ? `<small>${escapar(produto.ativo)} · ${escapar(produto.indicacao)}</small>` : produto.receita ? "<small>Exige receita</small>" : ""}</td>
        <td><strong>${moeda(centavos(produto))}</strong></td>
        <td>${produto.quantidade == null ? "—" : disponibilidade(produto)}</td>
        <td>${produto.local ? `<span class="tag azulclaro local-estoque">${icone("local")} ${escapar(produto.local)}</span>` : "—"}</td>
        <td><div class="linha">${botao("Editar", "editar-produto", "", `data-id="${escapar(produto.id)}"`)}
        ${botao("Remover", "remover-produto", "", `data-id="${escapar(produto.id)}"`)}</div></td></tr>`).join("")}</tbody></table></div>`;
}

function totalSacola() {
    return Array.from(estado.sacola.values()).reduce((total, item) => total + centavos(item.produto) * item.quantidade, 0);
}

function atualizarSacola() {
    const contador = document.querySelector("#contador");
    const frete = document.querySelector("#frete");
    if (!contador || !frete) return;
    const quantidade = Array.from(estado.sacola.values()).reduce((soma, item) => soma + item.quantidade, 0);
    contador.textContent = quantidade ? `Sacola (${quantidade})` : "Sacola";
    const metaCentavos = Math.max(0, Number(estado.configLoja.freteGratis || 80) * 100);
    const faltam = metaCentavos - totalSacola();
    frete.textContent = faltam > 0
        ? `Faltam ${moeda(faltam)} para frete grátis.`
        : "A sacola atingiu o valor de referência do frete grátis.";
    anunciarLeitor(`Sacola com ${quantidade} item(ns). Total ${moeda(totalSacola())}.`);
}

function abrirModal(titulo, html, largo = false) {
    modal.classList.remove("fechando");
    modal.classList.toggle("largo", largo);
    modal.setAttribute("aria-label", titulo);
    conteudoModal.innerHTML = `<button type="button" class="fechar" data-acao="fechar" aria-label="Fechar">×</button>
        <div class="pilha modal-animado"><h2 class="modal-titulo">${titulo}</h2>${html}</div>`;
    if (!modal.open) modal.showModal();
}

function fecharModalSuave() {
    if (!modal.open) return;
    modal.classList.add("fechando");
    setTimeout(() => {
        modal.classList.remove("fechando");
        if (modal.open) modal.close();
    }, 180);
}

function avisoReceitaHtml(exigeReceita) {
    if (!exigeReceita) return "";
    return `<p class="faixa"><strong>Atenção — Receita médica obrigatória:</strong> separe sua receita médica previamente para apresentar na retirada ou entrega.</p>`;
}

function modalQuantidadeProduto(id, qtdInicial = 1) {
    const produto = estado.produtos.find(p => p.id === String(id)) || estado.sacola.get(String(id))?.produto;
    if (!produto) return;
    const maxDisp = Math.max(1, quantidadeRestanteVisivel(produto) || Number(produto.quantidade ?? 1));
    const qtd = Math.min(Math.max(1, Number(qtdInicial) || 1), maxDisp);
    abrirModal(produto.nome, `
        <p>${escapar(produto.ativo || "")}${produto.ativo && produto.indicacao ? " · " : ""}${escapar(produto.indicacao || "")}</p>
        ${avisoReceitaHtml(produto.receita)}
        <div class="item">
            <div><strong>${moeda(centavos(produto))} un.</strong><small>${maxDisp} un. disponíveis</small></div>
            <div class="linha">
                ${botao("−", "modal-qtd-menos", "", `data-id="${escapar(produto.id)}" aria-label="Diminuir quantidade"`)}
                <span id="modal-qtd-valor" data-max="${maxDisp}">${qtd}</span>
                ${botao("+", "modal-qtd-mais", "", `data-id="${escapar(produto.id)}" aria-label="Aumentar quantidade"`)}
                ${botao(icone("lixeira"), "modal-qtd-zerar", "btn-icone", `data-id="${escapar(produto.id)}" aria-label="Remover"`)}
            </div>
        </div>
        ${resumo("Subtotal", qtd * centavos(produto))}
        <p id="modal-item-status" class="erro" role="status"></p>
        <div class="acoes-modal">
            ${botao("Comprar Agora", "preparar-compra-agora", "prim", `data-id="${escapar(produto.id)}"`)}
            ${botao("Adicionar à sacola", "confirmar-add-sacola", "azul", `data-id="${escapar(produto.id)}"`)}
        </div>`);
}

function alterarQuantidadeNoModal(delta) {
    const span = document.querySelector("#modal-qtd-valor");
    if (!span) return;
    const maxDisp = Number(span.dataset.max || 1);
    const atual = Number(span.textContent || 1);
    if (delta === 0 || atual + delta < 1) {
        fecharModalSuave();
        return;
    }
    const proximo = atual + delta;
    if (proximo > maxDisp) {
        const status = document.querySelector("#modal-item-status");
        if (status) status.textContent = `Quantidade máxima disponível: ${maxDisp} un.`;
        return;
    }
    span.textContent = String(proximo);
    const btnComId = span.parentElement?.querySelector("[data-id]") ?? null;
    const id = btnComId?.dataset?.id;
    const produto = estado.produtos.find(p => p.id === String(id));
    if (produto) {
        const totalEl = conteudoModal.querySelector(".total strong");
        if (totalEl) totalEl.textContent = moeda(proximo * centavos(produto));
    }
}

async function confirmarAdicaoSacola(id) {
    const span = document.querySelector("#modal-qtd-valor");
    const qtd = Math.max(1, Number(span?.textContent || 1));
    const produto = estado.produtos.find(p => p.id === String(id));
    const status = document.querySelector("#modal-item-status");
    if (!produto) return;

    const atualNaSacola = quantidadeNaSacola(produto.id);
    const limiteEstoque = Number(produto.quantidade ?? 0);
    if (atualNaSacola + qtd > limiteEstoque) {
        if (status) status.textContent = `Limite excedido. Restam ${Math.max(0, limiteEstoque - atualNaSacola)} un.`;
        return;
    }

    if (!estado.cliente) {
        estado.sacolaConvidado.set(produto.id, { produto, quantidade: atualNaSacola + qtd });
        await sincronizarSacolaBanco();
        atualizarCardNaVitrine(produto.id);
        abrirModal("Adicionado à sacola", `
            <p><strong>${escapar(produto.nome)}</strong> (${qtd} un.) foi adicionado à sacola.</p>
            <div class="acoes-modal">
                ${botao("Continuar comprando", "fechar")}
                ${botao("Ir para a sacola", "sacola", "azul")}
            </div>`);
        return;
    }

    try {
        await chamar("adicionarCarrinho", estado.cliente, String(produto.id), String(qtd));
        await sincronizarSacolaBanco();
        atualizarCardNaVitrine(produto.id);
        abrirModal("Adicionado à sacola", `
            <p><strong>${escapar(produto.nome)}</strong> (${qtd} un.) foi adicionado à sacola.</p>
            <div class="acoes-modal">
                ${botao("Continuar comprando", "fechar")}
                ${botao("Ir para a sacola", "sacola", "azul")}
            </div>`);
    } catch (erro) {
        if (status && erro instanceof Error) status.textContent = erro.message;
    }
}

async function alterarItemSacolaBanco(id, delta) {
    const chave = String(id);
    const item = estado.sacola.get(chave);
    if (!item) return;
    if (!estado.cliente) {
        const prod = estado.produtos.find(p => p.id === chave) || item.produto;
        const maxDisp = Number(prod.quantidade ?? 0);
        const prox = item.quantidade + delta;
        if (delta > 0 && prox > maxDisp) return;
        if (prox <= 0) estado.sacolaConvidado.delete(chave);
        else estado.sacolaConvidado.set(chave, { produto: prod, quantidade: prox });
        await sincronizarSacolaBanco();
        atualizarCardNaVitrine(chave);
        sacola();
        return;
    }
    try {
        if (delta > 0) {
            await chamar("adicionarCarrinho", estado.cliente, chave, "1");
        } else if (item.quantidade - 1 <= 0) {
            await chamar("removerCarrinho", estado.cliente, chave);
        } else {
            await chamar("removerCarrinho", estado.cliente, chave);
            await chamar("adicionarCarrinho", estado.cliente, chave, String(item.quantidade - 1));
        }
        await sincronizarSacolaBanco();
        atualizarCardNaVitrine(chave);
        sacola();
    } catch (erro) {
        if (erro instanceof Error) mostrarAviso(erro.message, true);
    }
}

async function removerItemSacolaBanco(id) {
    const chave = String(id);
    if (!estado.cliente) {
        estado.sacolaConvidado.delete(chave);
        await sincronizarSacolaBanco();
        atualizarCardNaVitrine(chave);
        sacola();
        return;
    }
    try {
        await chamar("removerCarrinho", estado.cliente, chave);
        await sincronizarSacolaBanco();
        atualizarCardNaVitrine(chave);
        sacola();
    } catch (erro) {
        if (erro instanceof Error) mostrarAviso(erro.message, true);
    }
}

function prepararCompraAgora(id) {
    const span = document.querySelector("#modal-qtd-valor");
    const qtd = Math.max(1, Number(span?.textContent || 1));
    const produto = estado.produtos.find(p => p.id === String(id));
    if (!produto) return;
    estado.itemCompraImediata = { produto, quantidade: qtd };
    if (!estado.cliente) {
        login(false, false, true);
        return;
    }
    abrirModalCompraImediata();
}

function abrirModalCompraImediata() {
    const alvo = estado.itemCompraImediata;
    if (!alvo) return;
    const { produto, quantidade } = alvo;
    const subtotalCentavos = quantidade * centavos(produto);
    abrirModal("Comprar agora", `
        <p>Confirme os detalhes de entrega para <strong>${escapar(produto.nome)}</strong> (${quantidade} un.).</p>
        ${avisoReceitaHtml(produto.receita)}
        <div class="grade duas">
            <label class="escolha"><input type="radio" name="entrega" value="balcao" ${estado.entrega === "balcao" ? "checked" : ""}> Retirar no balcão</label>
            <label class="escolha"><input type="radio" name="entrega" value="casa" ${estado.entrega === "casa" ? "checked" : ""}> Receber em casa</label>
        </div>
        <label class="campo">Observação para o balcão (opcional)<textarea id="observacao" rows="3" placeholder="Ex.: tenho receita, prefiro genérico…">${escapar(estado.observacao)}</textarea></label>
        ${resumo("Total", subtotalCentavos)}
        <p id="compra-imediata-status" class="erro" role="status"></p>
        <div class="acoes-modal">
            ${botao("Cancelar", "fechar")}
            ${botao("Confirmar compra", "confirmar-compra-imediata", "prim")}
        </div>`, true);
}

async function confirmarCompraImediata() {
    const alvo = estado.itemCompraImediata;
    const status = document.querySelector("#compra-imediata-status");
    if (!alvo) return;
    if (!estado.configLoja.aceitarPedidos) {
        if (status) status.textContent = "A loja está temporariamente pausada para novos pedidos.";
        return;
    }
    if (status) status.textContent = "Confirmando compra…";
    try {
        await chamar("confirmarCompra", String(alvo.produto.id), String(alvo.quantidade));
        const totalReais = ((alvo.quantidade * centavos(alvo.produto)) / 100).toFixed(2);
        await chamar("registrarVenda", estado.cliente, "LOJA", totalReais, `${alvo.produto.nome} (x${alvo.quantidade})`);
        estado.itemCompraImediata = null;
        modal.close();
        mostrarAviso("Compra confirmada. Cheque sua caixa de email para mais informações.", false);
        await buscar(estado.consulta, false, false);
    } catch (erro) {
        if (status && erro instanceof Error) status.textContent = erro.message;
    }
}

function sacola() {
    const itens = Array.from(estado.sacola.values());
    const temReceita = itens.some(({ produto }) => Boolean(produto.receita));
    const htmlItens = itens.map(({ produto, quantidade }) => `<div class="item"><div><strong>${escapar(produto.nome)}</strong>
        <small>${moeda(centavos(produto))} un.${produto.receita ? " · Exige receita" : ""}</small></div><div class="linha">
        ${botao("−", "menos", "", `data-id="${escapar(produto.id)}" aria-label="Diminuir quantidade"`)}
        <span>${quantidade}</span>${botao("+", "mais", "", `data-id="${escapar(produto.id)}" aria-label="Aumentar quantidade"`)}
        <strong>${moeda(quantidade * centavos(produto))}</strong>
        ${botao(icone("lixeira"), "retirar", "btn-icone", `data-id="${escapar(produto.id)}" aria-label="Remover item"`)}</div></div>`).join("");
    const botaoFinalizar = !itens.length
        ? botao("Confirmar compra", "", "prim", "disabled")
        : estado.cliente
            ? botao("Confirmar compra", "confirmar-compra", "prim")
            : botao("Entrar e finalizar", "login-sacola", "prim");
    abrirModal("Sua sacola", `<p>Revise os itens antes de confirmar o pedido.</p>
        ${avisoReceitaHtml(temReceita)}
        ${itens.length ? `<div class="pilha">${htmlItens}</div><div class="grade duas">
        <label class="escolha"><input type="radio" name="entrega" value="balcao" ${estado.entrega === "balcao" ? "checked" : ""}> Retirar no balcão</label>
        <label class="escolha"><input type="radio" name="entrega" value="casa" ${estado.entrega === "casa" ? "checked" : ""}> Receber em casa</label></div>
        <label class="campo">Observação para o balcão (opcional)<textarea id="observacao" rows="3" placeholder="Ex.: tenho receita, prefiro genérico…">${escapar(estado.observacao)}</textarea></label>`
        : '<p class="vazio">Sua sacola está vazia.</p>'}
        ${resumo("Total", totalSacola())}
        <p id="sacola-status" class="erro" role="status"></p>
        <div class="acoes-modal">${botao("Continuar comprando", "fechar")}${botaoFinalizar}</div>`, true);
}

async function confirmarCompra() {
    const status = document.querySelector("#sacola-status");
    const itens = Array.from(estado.sacola.values());
    if (!itens.length) return;
    if (!estado.configLoja.aceitarPedidos) {
        if (status) status.textContent = "A loja está temporariamente pausada para novos pedidos.";
        return;
    }
    if (status) status.textContent = "Confirmando pedido…";
    try {
        for (const { produto, quantidade } of itens) {
            await chamar("confirmarCompra", String(produto.id), String(quantidade));
        }
        const resumoStr = itens.map(({ produto, quantidade }) => `${produto.nome} (x${quantidade})`).join(", ");
        const totalReais = (totalSacola() / 100).toFixed(2);
        await chamar("registrarVenda", estado.cliente || "Consumidor", "LOJA", totalReais, resumoStr);
        if (estado.cliente) {
            await chamar("limparCarrinho", estado.cliente);
        }
        estado.sacola.clear();
        atualizarSacola();
        modal.close();
        mostrarAviso("Compra confirmada. Cheque sua caixa de email para mais informações.", false);
        await buscar(estado.consulta, false, false);
    } catch (erro) {
        if (status && erro instanceof Error) status.textContent = erro.message;
    }
}

function acessoAtendente() {
    acoes.innerHTML = "";
    pagina.innerHTML = `<section class="acesso-atendente tela-animada" aria-labelledby="marca-atendente">
        <div class="acesso-conjunto">
            <div class="cartao acesso-cartao">
                <header class="acesso-marca">
                    <span class="simbolo" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" focusable="false"><path d="M9 4h6v5h5v6h-5v5H9v-5H4V9h5z"/></svg></span>
                    <h1 id="marca-atendente">PharmaBalcão</h1>
                    <p>Terminal Inteligente do Atendente</p>
                </header>
                <form id="autenticacao" class="acesso-formulario" data-admin="true">
                    <label class="campo">Usuário / Matrícula
                        <span class="acesso-campo">${icone("pessoa")}<input name="login" required autocomplete="username" placeholder="Ex.: admin"></span>
                    </label>
                    <label class="campo">Senha
                        <span class="acesso-campo">${icone("cadeado")}<input name="senha" type="password" required autocomplete="current-password" placeholder="••••••••"></span>
                    </label>
                    <p class="erro acesso-status" role="status"></p>
                    <button class="btn grad full" type="submit">Acessar Terminal de Balcão</button>
                </form>
            </div>
            <footer class="acesso-rodape">
                <small>Acesso restrito ao atendente autorizado — Versão 1.0</small>
                <div class="acesso-navegacao">
                    ${botao("Voltar ao início", "inicio", "link")}
                </div>
            </footer>
        </div>
    </section>`;
}

function login(cadastro = false, voltarSacola = false, comprarImediato = false, modoBalcao = false) {
    const titulo = cadastro ? "Criar minha conta" : comprarImediato ? "Entrar e comprar agora" : "Entrar na loja";
    abrirModal(titulo, `
        <p>${modoBalcao ? "Cadastre o cliente com CPF para atendimento no balcão." : "Acompanhe o status dos seus pedidos e receba avisos de reposição."}</p>
        <form id="autenticacao" class="pilha" data-cadastro="${cadastro}" data-sacola="${voltarSacola}" data-imediato="${comprarImediato}" data-balcao="${modoBalcao}">
        ${cadastro ? campo("Nome completo", "nome", "text", 'required autocomplete="name" placeholder="Maria Aparecida Souza"') : ""}
        ${cadastro ? campo("CPF", "cpf", "text", 'required placeholder="000.000.000-00"') : ""}
        ${campo("E-mail", "login", cadastro ? "email" : "text", 'required autocomplete="username" placeholder="voce@email.com"')}
        ${cadastro ? campo("WhatsApp", "whatsapp", "tel", 'placeholder="(11) 98876-1122"') : ""}
        ${campo("Senha", "senha", "password", 'required minlength="6" placeholder="••••••"')}
        <p class="erro acesso-status" role="status"></p><div class="entre">
        ${botao(cadastro ? "Já tenho conta" : "Não tenho conta", cadastro ? "login" : "cadastro", "link")}
        <button class="btn azul" type="submit">${cadastro ? "Criar conta" : comprarImediato ? "Entrar e comprar agora" : "Entrar"}</button>
        </div></form>`);
}

async function autenticar(formulario) {
    const dados = new FormData(formulario);
    const { admin, cadastro, sacola: retorno, imediato, balcao } = formulario.dataset;
    const campoStatus = formulario.querySelector("[role=status]");
    const enviar = formulario.querySelector("[type=submit]");
    const usuario = String(dados.get("login") || "").trim();
    const senha = String(dados.get("senha") || "");
    const cpf = String(dados.get("cpf") || "").trim();
    const criandoConta = cadastro === "true";
    const acessoAdmin = admin === "true";
    const cadastroBalcao = balcao === "true";
    const formularioAtivo = () => formulario.isConnected && (acessoAdmin ? estado.tela === "acesso-atendente" : modal.open);
    const [nome, ...sobrenomes] = String(dados.get("nome") || "").trim().split(/\s+/);
    if (!usuario || (criandoConta && (!nome || sobrenomes.length === 0 || !cpf))) {
        if (campoStatus) campoStatus.textContent = criandoConta ? "Informe nome completo, CPF, login e senha." : "Usuário ou Senha incorretos";
        return;
    }
    if (enviar instanceof HTMLButtonElement) enviar.disabled = true;
    if (campoStatus) campoStatus.textContent = "Aguarde…";
    try {
        if (criandoConta) {
            await chamar("cadastro", nome, sobrenomes.join(" "), usuario, senha, senha, cpf);
            if (!formularioAtivo()) return;
            if (cadastroBalcao) {
                modal.close();
                await carregarClientesBalcao(cpf);
                mostrarAviso("Cliente cadastrado com sucesso!", false);
                return;
            }
            login();
            const modalStatus = conteudoModal?.querySelector("[role=status]");
            if (modalStatus) modalStatus.textContent = "Conta criada. Entre com seu login.";
        } else {
            const respLogin = await chamar("login", usuario, senha, acessoAdmin ? "ADMIN" : "CLIENTE");
            if (!formularioAtivo()) return;
            if (acessoAdmin) {
                if (modal.open) modal.close();
                estado.atendente = respLogin?.login || usuario;
                navegar("terminal");
            } else {
                estado.cliente = respLogin?.login || usuario;
                estado.nomeCliente = respLogin?.nome || estado.cliente;
                await migrarSacolaConvidadoParaBanco();
                await sincronizarSacolaBanco();
                navegar("loja");
                if (imediato === "true" && estado.itemCompraImediata) {
                    abrirModalCompraImediata();
                } else if (retorno === "true") {
                    if (modal.open) modal.close();
                    sacola();
                } else if (modal.open) {
                    modal.close();
                }
            }
        }
    } catch {
        if (formularioAtivo() && campoStatus) {
            campoStatus.textContent = criandoConta
                ? "Não foi possível concluir o cadastro. Verifique os dados informados."
                : "Usuário ou Senha incorretos";
        }
    } finally {
        if (enviar instanceof HTMLButtonElement) enviar.disabled = false;
    }
}

function terminal() {
    submarca.textContent = "Terminal do Atendente";
    acoes.innerHTML = `<nav class="abas" aria-label="Terminal do atendente">
        ${abas.map(([aba, simbolo], i) => botao(icone(simbolo) + " " + aba, "aba", i === estado.aba ? "ativa" : "",
        `data-aba="${i}" ${i === estado.aba ? 'aria-current="page"' : ""}`)).join("")}</nav>`;
    const paineis = [estoque, checkin, pedidos, historico, configuracoes];
    pagina.innerHTML = `<section class="limite terminal pilha tela-animada">
        <div class="terminal-sessao linha"><small>Atendente · ${escapar(estado.atendente)}</small>
        ${botao(icone("sair") + " Sair", "sair-atendente")}</div>
        <div id="aviso-operacao" class="faixa toast-animado" hidden></div>
        ${paineis[estado.aba]()}</section>`;
    if (estado.aba === 0) void buscar(estado.estoque, true);
    if (estado.aba === 1) {
        void carregarClientesBalcao("");
        void carregarProdutosCheckin("");
    }
    if (estado.aba === 2) {
        void carregarHistorico();
        void carregarItensZerados();
    }
    if (estado.aba === 3) void carregarHistorico();
}

function estoque() {
    return `<section class="cartao pilha"><div class="estoque-busca">
        ${formularioBusca("busca-estoque", estado.estoque)}
        ${botao("+ Cadastrar novo produto", "novo-produto", "azul")}
        </div><div class="entre"><small>Consulta e gestão conectadas ao Oracle (TB_PRODUTOS).</small></div></section>
        <div id="resultado" class="pilha" aria-live="polite"></div>`;
}

function totalCheckin() {
    return estado.carrinhoCheckin.reduce((soma, item) => soma + centavos(item.produto) * Number(item.quantidade), 0);
}

function restanteProdutoCheckin(produto) {
    const noCarrinho = estado.carrinhoCheckin.find(it => String(it.produto.id) === String(produto.id))?.quantidade ?? 0;
    return Math.max(0, Number(produto.quantidade ?? 0) - Number(noCarrinho));
}

function renderBlocoAdicionarCheckin() {
    if (!estado.clienteCheckin) return "";
    const disponiveis = estado.produtosCheckin.filter(p => restanteProdutoCheckin(p) > 0);
    if (!disponiveis.length) {
        return `<div class="faixa"><small>Nenhum produto com estoque restante para adicionar.</small></div>`;
    }
    const selEl = document.querySelector("#select-produto-checkin");
    const selId = selEl instanceof HTMLSelectElement ? selEl.value : undefined;
    const escolhido = disponiveis.find(p => String(p.id) === String(selId)) || disponiveis[0];
    const maxQtd = Math.max(1, restanteProdutoCheckin(escolhido));
    const qtdAtual = Math.min(Math.max(1, Number(estado.qtdAddCheckin || 1)), maxQtd);
    estado.qtdAddCheckin = qtdAtual;
    const maisDesabilitado = qtdAtual >= maxQtd ? "disabled" : "";

    return `<div class="faixa pilha" id="bloco-add-checkin">
        <label class="campo">Adicionar produto ao carrinho do cliente
            <select id="select-produto-checkin">
                ${disponiveis.map(p => `<option value="${escapar(p.id)}" ${String(p.id) === String(escolhido.id) ? "selected" : ""}>${escapar(p.nome)} (${moeda(centavos(p))} · ${restanteProdutoCheckin(p)} un. disp.)</option>`).join("")}
            </select>
        </label>
        <div class="linha entre">
            <div class="linha">
                ${botao("−", "checkin-qtd-menos", "", 'aria-label="Diminuir quantidade"')}
                <span id="checkin-qtd-valor" data-max="${maxQtd}">${qtdAtual}</span>
                ${botao("+", "checkin-qtd-mais", "", `${maisDesabilitado} aria-label="Aumentar quantidade"`)}
            </div>
            ${botao("Adicionar item", "checkin-add-item", "azul")}
        </div>
    </div>`;
}

function checkin() {
    const clienteInfo = estado.clienteCheckin
        ? `<div class="faixa"><strong>Cliente vinculado:</strong> ${escapar(estado.clienteCheckin.nome)} ${escapar(estado.clienteCheckin.sobrenome)} · CPF: ${escapar(estado.clienteCheckin.cpf || "—")} · ${escapar(estado.clienteCheckin.login)}</div>`
        : '<p id="cliente-vinculado" class="tag" hidden></p>';

    const linhasCarrinho = estado.carrinhoCheckin.length
        ? estado.carrinhoCheckin.map(item => `<tr>
            <td><strong>${escapar(item.produto.nome)}</strong></td>
            <td>${item.quantidade}</td>
            <td>${moeda(centavos(item.produto))}</td>
            <td><strong>${moeda(centavos(item.produto) * item.quantidade)}</strong></td>
            <td>${botao("Remover", "checkin-remover-item", "", `data-id="${escapar(item.produto.id)}"`)}</td>
          </tr>`).join("")
        : `<tr><td colspan="5" class="vazio">${estado.clienteCheckin ? "Carrinho vazio para este cliente." : "Selecione um cliente para visualizar o carrinho."}</td></tr>`;

    return `<div class="grade duas checkin-grade">
        <section class="cartao pilha">
            <div class="entre"><h3>Check-in do Cliente</h3>${botao(icone("pessoa") + " Novo cliente", "cliente-balcao")}</div>
            <form id="form-busca-cpf" class="busca">
                <div class="busca-campo">
                    <button class="busca-enviar" type="submit" aria-label="Buscar cliente">${icone("busca")}</button>
                    <input name="cpf" type="search" placeholder="Digite o CPF ou nome do cliente">
                </div>
            </form>
            <div id="lista-clientes-checkin" class="pilha clientes-balcao"></div>
            ${clienteInfo}
            <h3 class="rotulo-secao">Itens do carrinho</h3>
            <div class="tabela tabela-rolavel tabela-checkin-desktop"><table>
                <thead><tr><th>Nome</th><th>Qtd.</th><th>Unit.</th><th>Subtotal</th><th>Ação</th></tr></thead>
                <tbody id="corpo-carrinho-checkin">${linhasCarrinho}</tbody>
            </table></div>
            <div id="area-add-checkin">${renderBlocoAdicionarCheckin()}</div>
            ${resumo("VALOR TOTAL (R$)", totalCheckin())}
            ${botao("Finalizar Compra", "checkin-finalizar", "grad full", estado.clienteCheckin && estado.carrinhoCheckin.length ? "" : "disabled")}
        </section>
        <section id="resumo-fechamento-checkin" class="cartao resumo-checkin" aria-label="Resumo do fechamento">
            ${vazio("O resumo do fechamento aparecerá aqui após finalizar a venda.")}
        </section>
    </div>`;
}

async function carregarClientesBalcao(filtro = "") {
    const listaEl = document.querySelector("#lista-clientes-checkin");
    if (!listaEl) return;
    try {
        const clientes = await chamar("buscarClientes", filtro);
        estado.clientesBalcao = clientes;
        listaEl.innerHTML = clientes.length
            ? clientes.map((c, idx) => `<div class="item">
                <div><strong>${escapar(c.nome)} ${escapar(c.sobrenome)}</strong><small>CPF: ${escapar(c.cpf || "Não informado")} · ${escapar(c.login)}</small></div>
                ${botao("Selecionar", "selecionar-cliente-checkin", "azul", `data-idx="${idx}"`)}
              </div>`).join("")
            : '<small>Nenhum cliente encontrado.</small>';
    } catch (erro) {
        if (erro instanceof Error) mostrarAviso(erro.message, true);
    }
}

async function carregarProdutosCheckin(termo = "") {
    try {
        const brutos = await chamar("buscar", termo || "%");
        estado.produtosCheckin = brutos.map(normalizarProduto).filter(p => Number(p.quantidade ?? 0) > 0);
        const area = document.querySelector("#area-add-checkin");
        if (area) area.innerHTML = renderBlocoAdicionarCheckin();
    } catch { }
}

function alterarQtdCheckin(delta) {
    const span = document.querySelector("#checkin-qtd-valor");
    if (!(span instanceof HTMLElement)) return;
    const maxQtd = Math.max(1, Number(span.dataset.max || 1));
    const atual = Math.max(1, Number(span.textContent || 1));
    estado.qtdAddCheckin = Math.min(maxQtd, Math.max(1, atual + delta));
    const area = document.querySelector("#area-add-checkin");
    if (area) area.innerHTML = renderBlocoAdicionarCheckin();
}

async function selecionarClienteCheckin(idx) {
    const cli = estado.clientesBalcao[Number(idx)];
    if (!cli) return;
    estado.clienteCheckin = cli;
    estado.qtdAddCheckin = 1;
    try {
        const itens = await chamar("listarCarrinho", cli.login);
        estado.carrinhoCheckin = itens.map(it => ({
            produto: normalizarProduto(it.produto),
            quantidade: Number(it.quantidade)
        }));
        navegar("terminal");
    } catch (erro) {
        if (erro instanceof Error) mostrarAviso(erro.message, true);
    }
}

async function adicionarItemCheckin() {
    if (!estado.clienteCheckin) return;
    const sel = document.querySelector("#select-produto-checkin");
    const prodId = sel instanceof HTMLSelectElement ? sel.value : undefined;
    const qtd = Math.max(1, Number(estado.qtdAddCheckin || 1));
    if (!prodId) return;
    try {
        await chamar("adicionarCarrinho", estado.clienteCheckin.login, String(prodId), String(qtd));
        const itens = await chamar("listarCarrinho", estado.clienteCheckin.login);
        estado.carrinhoCheckin = itens.map(it => ({
            produto: normalizarProduto(it.produto),
            quantidade: Number(it.quantidade)
        }));
        estado.qtdAddCheckin = 1;
        navegar("terminal");
    } catch (erro) {
        if (erro instanceof Error) mostrarAviso(erro.message, true);
    }
}

async function removerItemCheckin(prodId) {
    if (!estado.clienteCheckin || !prodId) return;
    try {
        await chamar("removerCarrinho", estado.clienteCheckin.login, String(prodId));
        const itens = await chamar("listarCarrinho", estado.clienteCheckin.login);
        estado.carrinhoCheckin = itens.map(it => ({
            produto: normalizarProduto(it.produto),
            quantidade: Number(it.quantidade)
        }));
        navegar("terminal");
    } catch (erro) {
        if (erro instanceof Error) mostrarAviso(erro.message, true);
    }
}

async function finalizarCheckin() {
    if (!estado.clienteCheckin || !estado.carrinhoCheckin.length) return;
    const cli = estado.clienteCheckin;
    const itens = [...estado.carrinhoCheckin];
    try {
        let total = 0;
        const partes = [];
        for (const it of itens) {
            await chamar("confirmarCompra", String(it.produto.id), String(it.quantidade));
            total += centavos(it.produto) * it.quantidade;
            partes.push(`${it.produto.nome} (x${it.quantidade})`);
        }
        await chamar("registrarVenda", cli.login, "BALCAO", (total / 100).toFixed(2), partes.join(", "));
        await chamar("limparCarrinho", cli.login);

        estado.clienteCheckin = null;
        estado.carrinhoCheckin = [];
        navegar("terminal");
        const resumoBox = document.querySelector("#resumo-fechamento-checkin");
        if (resumoBox) {
            resumoBox.innerHTML = `<div class="pilha">
                <h3>Compra efetuada</h3>
                <p><strong>Cliente:</strong> ${escapar(cli.nome)} ${escapar(cli.sobrenome)} (${escapar(cli.cpf || cli.login)})</p>
                <p><strong>Itens:</strong> ${escapar(partes.join(", "))}</p>
                ${resumo("Total pago", total)}
            </div>`;
        }
        mostrarAviso("Compra efetuada", false);
    } catch (erro) {
        if (erro instanceof Error) mostrarAviso(erro.message, true);
    }
}

function pedidos() {
    return `<div class="grade pedidos-grade"><section class="cartao pilha">
        <div class="entre"><h3 class="titulo-icone">${icone("pacote")} Pedidos e vendas confirmadas <span id="qtd-pedidos" class="tag azulclaro">0</span></h3></div>
        <div id="lista-pedidos" class="pilha">${vazio("Carregando registros…", "pacote")}</div></section>
        <section class="cartao pilha"><div><h3 class="titulo-icone">${icone("sino")} Avisos de reposição <span id="qtd-zerados" class="tag">0</span></h3>
        <small>Produtos ativos com 0 unidades no estoque.</small></div>
        <div id="lista-zerados" class="pilha">${vazio("Consultando estoque zerado…", "sino")}</div></section></div>`;
}

async function carregarItensZerados() {
    const alvo = document.querySelector("#lista-zerados");
    const qtdEl = document.querySelector("#qtd-zerados");
    if (!alvo) return;
    try {
        const zerados = await chamar("listarZerados");
        estado.itensZerados = zerados.map(normalizarProduto);
        if (qtdEl) qtdEl.textContent = String(estado.itensZerados.length);
        alvo.innerHTML = estado.itensZerados.length
            ? estado.itensZerados.map(p => `<div class="item">
                <div><strong>${escapar(p.nome)}</strong><small>ID ${escapar(p.id)} · 0 un. disponíveis</small></div>
                ${botao("Editar estoque", "editar-estoque-zerado", "azul", `data-id="${escapar(p.id)}"`)}
              </div>`).join("")
            : vazio("Nenhum produto com estoque zerado.", "sino");
    } catch (erro) {
        if (erro instanceof Error) mostrarAviso(erro.message, true);
    }
}

function historico() {
    return `<section class="cartao pilha"><div class="entre"><h3 class="titulo-icone">${icone("historico")} Histórico de Vendas por Cliente</h3>
        <form id="busca-historico" class="busca"><div class="busca-campo">
        <button class="busca-enviar" type="submit" aria-label="Filtrar">${icone("busca")}</button>
        <input name="filtro" type="search" placeholder="Filtrar por cliente ou item"></div></form></div>
        <div id="lista-historico" class="pilha">${vazio("Consultando histórico no Oracle…", "historico")}</div></section>`;
}

async function carregarHistorico(filtro = "") {
    try {
        const registros = await chamar("listarHistorico", filtro);
        const histEl = document.querySelector("#lista-historico");
        if (histEl) {
            histEl.innerHTML = registros.length
                ? registros.map(r => `<div class="item"><div><strong>${escapar(r.cliente)}</strong><small>${escapar(r.data)} · ${escapar(r.canal)} · ${escapar(r.itens)}</small></div><strong>${moeda(Math.round(Number(r.total) * 100))}</strong></div>`).join("")
                : vazio("Nenhuma venda registrada no Oracle ainda.", "historico");
        }
        const pedEl = document.querySelector("#lista-pedidos");
        const qtdEl = document.querySelector("#qtd-pedidos");
        if (qtdEl) qtdEl.textContent = String(registros.length);
        if (pedEl) {
            pedEl.innerHTML = registros.length
                ? registros.map(r => `<div class="item"><div><strong>#${r.id} · ${escapar(r.cliente)}</strong><small>${escapar(r.data)} · ${escapar(r.itens)}</small></div><strong>${moeda(Math.round(Number(r.total) * 100))}</strong></div>`).join("")
                : vazio("Nenhum pedido online registrado.", "pacote");
        }
    } catch (erro) {
        if (erro instanceof Error) mostrarAviso(erro.message, true);
    }
}

function configuracoes() {
    if (estado.configuracoesAbertas) return painelConfiguracoes();
    return `<section class="central cartao pilha area-protegida"><div><h3 class="titulo-icone">${icone("cadeado")} Área protegida</h3>
        <p>Informe a senha master para personalizar o site.</p></div>
        <form id="form-master" class="pilha">
        ${campo("Senha master", "master", "password", 'required placeholder="••••••"')}
        <p id="master-status" class="erro" role="status"></p>
        <button type="submit" class="btn azul full">${icone("cadeado")} Desbloquear configurações</button>
        </form></section>`;
}

function painelConfiguracoes() {
    return `<form id="form-config-loja" class="pilha">
        <section class="cartao pilha"><h3 class="titulo-icone">${icone("ajustes")} Identidade e parâmetros</h3><div class="grade duas">
        ${campo("Nome da farmácia", "nome", "text", `value="${escapar(estado.configLoja.nome)}"`)}
        ${campo("Frete grátis a partir de (R$)", "freteGratis", "number", `min="0" value="${escapar(estado.configLoja.freteGratis)}"`)}
        ${campo("Cor principal", "corPrimaria", "color", `value="${escapar(estado.configLoja.corPrimaria)}"`)}
        ${campo("Cor de destaque", "corDestaque", "color", `value="${escapar(estado.configLoja.corDestaque)}"`)}</div>
        <label class="linha-switch">Exibir preços na loja online <input type="checkbox" name="exibirPrecos" ${estado.configLoja.exibirPrecos ? "checked" : ""}></label>
        <label class="linha-switch">Loja aceitando novos pedidos <input type="checkbox" name="aceitarPedidos" ${estado.configLoja.aceitarPedidos ? "checked" : ""}></label>
        <div class="acoes-modal">${botao("Bloquear", "bloquear-config")}<button type="submit" class="btn azul">Salvar configurações</button></div>
        </section></form>`;
}

async function formularioProduto(id = null, recarregarZerados = false) {
    let produto = id
        ? (estado.produtos.find(item => item.id === id) || estado.itensZerados.find(item => item.id === id))
        : undefined;
    if (id) {
        try {
            const encontrados = await chamar("buscar", String(id));
            const fresco = encontrados.find(item => String(item.id) === String(id));
            if (fresco) produto = normalizarProduto(fresco);
        } catch { }
    }
    const titulo = produto ? "Atualizar produto" : "Cadastrar novo produto";
    abrirModal(titulo, `
        <p>Preencha os dados do produto no Oracle.</p>
        <form id="form-produto" class="pilha" data-id="${escapar(produto?.id ?? "")}" data-zerados="${recarregarZerados}">
        ${campo("Código EAN", "ean", "text", `inputmode="numeric" placeholder="7891234567898" value="${escapar(produto?.ean ?? "0000000000000")}"`)}
        <div class="grade duas">${campo("Nome", "nome", "text", `required value="${escapar(produto?.nome ?? "")}"`)}
        ${campo("Princípio ativo", "principio", "text", `value="${escapar(produto?.ativo ?? "Principio ativo padrao")}"`)}</div>
        ${campo("Indicação", "indicacao", "text", `value="${escapar(produto?.indicacao ?? "Uso geral")}"`)}
        <div class="grade tres">${campo("Preço (R$)", "preco", "number", `required min="0.01" step="0.01" placeholder="0,00" value="${escapar(produto?.preco ?? "")}"`)}
        ${campo("Quantidade em estoque", "estoque", "number", `required min="0" placeholder="10" value="${escapar(produto?.quantidade ?? "10")}"`)}
        ${campo("Localização Física", "local", "text", `placeholder="Balcao Central" value="${escapar(produto?.local ?? "Balcao Central")}"`)}</div>
        <label><input type="checkbox" name="receita" ${produto?.receita ? "checked" : ""}> Exige receita</label>
        <p id="produto-status" class="erro" role="status"></p>
        <div class="acoes-modal">${botao("Cancelar", "fechar")}<button type="submit" class="btn prim">Salvar no Banco Oracle</button></div>
        </form>`, true);
}

async function salvarProduto(formulario) {
    const dados = new FormData(formulario);
    const status = formulario.querySelector("#produto-status");
    const id = formulario.dataset.id?.trim() || "";
    const recarregarZerados = formulario.dataset.zerados === "true";
    const ean = String(dados.get("ean") || "0000000000000").trim();
    const nome = String(dados.get("nome") || "").trim();
    const principio = String(dados.get("principio") || "Principio ativo padrao").trim();
    const indicacao = String(dados.get("indicacao") || "Uso geral").trim();
    const preco = String(dados.get("preco") || "0").trim();
    const estoqueQtd = String(dados.get("estoque") || "0").trim();
    const local = String(dados.get("local") || "Balcao Central").trim();
    const receita = formulario.querySelector('input[name="receita"]')?.checked ? "true" : "false";
    if (!nome || Number(preco) <= 0) {
        if (status) status.textContent = "Informe nome e preço válido.";
        return;
    }
    if (status) status.textContent = "Salvando no Oracle…";
    try {
        if (id) {
            await chamar("atualizarProduto", id, ean, nome, principio, indicacao, preco, estoqueQtd, local, receita);
            mostrarAviso("Produto atualizado com sucesso no Oracle.", false);
        } else {
            await chamar("cadastrarProduto", ean, nome, principio, indicacao, preco, estoqueQtd, local, receita);
            mostrarAviso("Produto cadastrado com sucesso no Oracle.", false);
        }
        modal.close();
        if (recarregarZerados) {
            await carregarItensZerados();
        } else if (estado.aba === 0) {
            await buscar(estado.estoque, true, false);
        }
    } catch (erro) {
        if (status && erro instanceof Error) status.textContent = erro.message;
    }
}

async function removerProduto(id) {
    if (!id) return;
    try {
        await chamar("removerProduto", String(id));
        mostrarAviso("Produto removido do catálogo ativo no Oracle.", false);
        await buscar(estado.estoque, true, false);
    } catch (erro) {
        if (erro instanceof Error) mostrarAviso(erro.message, true);
    }
}

function solicitarAvisoReposicao() {
    if (!estado.cliente) {
        abrirModal("Entrar para receber aviso", `
            <p>Faça login para que possamos enviar o aviso de reposição por e-mail.</p>
            <div class="acoes-modal">
                ${botao("Cancelar", "fechar")}
                ${botao("Fazer login", "login", "azul")}
            </div>`);
        return;
    }
    abrirModal("Avise-me quando chegar", `
        <p>Enviaremos uma mensagem por e-mail assim que o produto estiver disponível novamente.</p>
        <div class="acoes-modal">${botao("Fechar", "fechar", "prim")}</div>`);
}

function navegar(tela) {
    estado.versao++;
    estado.tela = tela;
    if (tela === "acesso-atendente") acessoAtendente();
    else if (tela === "loja") loja();
    else if (tela === "terminal" && estado.atendente) terminal();
    else inicio();
    window.scrollTo(0, 0);
}

const comandos = {
    inicio: () => navegar("inicio"),
    loja: () => navegar("loja"),
    atendente: () => estado.atendente ? navegar("terminal") : navegar("acesso-atendente"),
    login: () => login(),
    "login-sacola": () => login(false, true, false, false),
    cadastro: () => login(true),
    "cliente-balcao": () => login(true, false, false, true),
    "selecionar-cliente-checkin": ({ idx }) => { void selecionarClienteCheckin(idx); },
    "checkin-qtd-mais": () => alterarQtdCheckin(1),
    "checkin-qtd-menos": () => alterarQtdCheckin(-1),
    "checkin-add-item": () => { void adicionarItemCheckin(); },
    "checkin-remover-item": ({ id }) => { void removerItemCheckin(id); },
    "checkin-finalizar": () => { void finalizarCheckin(); },
    "editar-estoque-zerado": ({ id }) => { void formularioProduto(id, true); },
    "sair-cliente": () => {
        estado.cliente = "";
        estado.nomeCliente = "";
        estado.itemCompraImediata = null;
        estado.sacola.clear();
        estado.entrega = "balcao";
        estado.observacao = "";
        navegar("loja");
    },
    "sair-atendente": () => {
        estado.atendente = "";
        estado.aba = 0;
        estado.configuracoesAbertas = false;
        estado.estoque = "";
        estado.clienteCheckin = null;
        estado.carrinhoCheckin = [];
        navegar("inicio");
    },
    sacola,
    fechar: fecharModalSuave,
    "abrir-compra-item": ({ id }) => modalQuantidadeProduto(id, 1),
    "modal-qtd-mais": () => alterarQuantidadeNoModal(1),
    "modal-qtd-menos": () => alterarQuantidadeNoModal(-1),
    "modal-qtd-zerar": () => alterarQuantidadeNoModal(0),
    "confirmar-add-sacola": ({ id }) => { void confirmarAdicaoSacola(id); },
    "preparar-compra-agora": ({ id }) => prepararCompraAgora(id),
    "confirmar-compra-imediata": () => { void confirmarCompraImediata(); },
    "aviso-reposicao": solicitarAvisoReposicao,
    mais: ({ id }) => { void alterarItemSacolaBanco(id, 1); },
    menos: ({ id }) => { void alterarItemSacolaBanco(id, -1); },
    retirar: ({ id }) => { void removerItemSacolaBanco(id); },
    "confirmar-compra": () => { void confirmarCompra(); },
    aba: ({ aba }) => { estado.aba = Number(aba); estado.configuracoesAbertas = false; navegar("terminal"); },
    "novo-produto": () => { void formularioProduto(); },
    "editar-produto": ({ id }) => { void formularioProduto(id); },
    "remover-produto": ({ id }) => { void removerProduto(id); },
    "bloquear-config": () => { estado.configuracoesAbertas = false; navegar("terminal"); }
};

document.addEventListener("click", evento => {
    const alvo = evento.target instanceof Element ? evento.target.closest("button[data-acao]") : null;
    if (alvo instanceof HTMLButtonElement && !alvo.disabled) comandos[alvo.dataset.acao]?.(alvo.dataset);
});
document.addEventListener("change", evento => {
    if (evento.target instanceof Element && evento.target.id === "select-produto-checkin") {
        estado.qtdAddCheckin = 1;
        const area = document.querySelector("#area-add-checkin");
        if (area) area.innerHTML = renderBlocoAdicionarCheckin();
    }
});
document.addEventListener("submit", async evento => {
    if (!(evento.target instanceof HTMLFormElement)) return;
    const formulario = evento.target;
    evento.preventDefault();
    if (formulario.id === "autenticacao") await autenticar(formulario);
    if (formulario.id === "form-produto") await salvarProduto(formulario);
    if (formulario.id === "form-busca-cpf") {
        const cpf = String(new FormData(formulario).get("cpf") || "");
        await carregarClientesBalcao(cpf);
    }
    if (formulario.id === "busca-loja") {
        estado.consulta = String(new FormData(formulario).get("consulta") || "");
        await buscar(estado.consulta, false);
    }
    if (formulario.id === "busca-estoque") {
        estado.estoque = String(new FormData(formulario).get("consulta") || "");
        await buscar(estado.estoque, true);
    }
    if (formulario.id === "busca-historico") {
        const filtro = String(new FormData(formulario).get("filtro") || "");
        await carregarHistorico(filtro);
    }
    if (formulario.id === "form-master") {
        const senha = String(new FormData(formulario).get("master") || "");
        const status = formulario.querySelector("#master-status");
        try {
            await chamar("validarMaster", senha);
            estado.configuracoesAbertas = true;
            navegar("terminal");
        } catch (erro) {
            if (status && erro instanceof Error) status.textContent = erro.message;
        }
    }
    if (formulario.id === "form-config-loja") {
        const dados = new FormData(formulario);
        estado.configLoja = {
            nome: String(dados.get("nome") || "PharmaBalcão").trim(),
            freteGratis: Number(dados.get("freteGratis") || 80),
            corPrimaria: String(dados.get("corPrimaria") || "#059669"),
            corDestaque: String(dados.get("corDestaque") || "#2563eb"),
            exibirPrecos: Boolean(formulario.querySelector('input[name="exibirPrecos"]')?.checked),
            aceitarPedidos: Boolean(formulario.querySelector('input[name="aceitarPedidos"]')?.checked)
        };
        document.documentElement.style.setProperty("--verde", estado.configLoja.corPrimaria);
        document.documentElement.style.setProperty("--azul", estado.configLoja.corDestaque);
        mostrarAviso("As configurações foram atualizadas com sucesso.", false);
    }
});
modal.addEventListener("input", evento => {
    if (!(evento.target instanceof Element)) return;
    if (evento.target.id === "observacao" && evento.target instanceof HTMLTextAreaElement) {
        estado.observacao = evento.target.value;
    }
    if (evento.target instanceof HTMLInputElement && evento.target.name === "entrega") {
        estado.entrega = evento.target.value;
    }
});
navegar("inicio");