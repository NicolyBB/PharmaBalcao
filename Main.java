import Controller.CarrinhoController;
import Controller.ClienteController;
import Controller.MedicamentoController;
import Controller.VendaController;
import Model.Cliente;
import Model.DAO.CarrinhoDAO.ItemPersistido;
import Model.Medicamento;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.awt.Desktop;
import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.Executors;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Ponto de entrada do PharmaBalcão.
 * Sobe o servidor HTTP local multiplataforma (Windows, Linux e macOS) que conecta
 * a interface web aos controladores MVC e ao banco Oracle via JDBC.
 */
public final class Main {
    private static final String SENHA_MASTER = "admin123";
    private static final Map<String, String> TIPOS_MIME = Map.ofEntries(
            Map.entry(".html", "text/html; charset=utf-8"),
            Map.entry(".css", "text/css; charset=utf-8"),
            Map.entry(".js", "application/javascript; charset=utf-8"),
            Map.entry(".json", "application/json; charset=utf-8"),
            Map.entry(".svg", "image/svg+xml"),
            Map.entry(".png", "image/png"),
            Map.entry(".jpg", "image/jpeg")
    );

    private Main() { }

    /**
     * Inicia o servidor HTTP na porta 8080 e abre a interface no navegador padrão.
     *
     * @param args argumentos de linha de comando (não utilizados)
     * @throws Exception se falhar ao iniciar o servidor HTTP
     */
    public static void main(String[] args) throws Exception {
        int porta = 8080;
        Path raizWeb = Paths.get("web").toAbsolutePath().normalize();
        HttpServer servidor = HttpServer.create(new InetSocketAddress(porta), 0);

        servidor.createContext("/api/local", Main::tratarApi);
        servidor.createContext("/", exchange -> servirArquivo(exchange, raizWeb));
        servidor.setExecutor(Executors.newCachedThreadPool());
        servidor.start();

        String url = "http://localhost:" + porta + "/ponte.html";
        System.out.println("PharmaBalcão ativo em " + url);
        abrirNavegador(url);
    }

    private static void tratarApi(HttpExchange exchange) throws IOException {
        try {
            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                responderJson(exchange, 405, "{\"ok\":false,\"erro\":\"Método não permitido.\"}");
                return;
            }
            String corpo = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
            String operacao = extrairOperacao(corpo);
            List<String> args = extrairArgumentos(corpo);

            String json = executarOperacao(operacao, args);
            responderJson(exchange, 200, json);
        } catch (Exception e) {
            responderJson(exchange, 200, "{\"ok\":false,\"erro\":\"" + escaparJson(e.getMessage()) + "\"}");
        }
    }

    private static String executarOperacao(String operacao, List<String> args) {
        ClienteController clienteCtrl = new ClienteController();
        MedicamentoController medCtrl = new MedicamentoController();
        VendaController vendaCtrl = new VendaController();
        CarrinhoController carrinhoCtrl = new CarrinhoController();

        switch (operacao) {
            case "buscar" -> {
                String termo = arg(args, 0, "%");
                List<Medicamento> lista = medCtrl.acaoBuscarProduto(termo);
                if (lista == null) {
                    return "{\"ok\":false,\"erro\":\"Não foi possível consultar o catálogo no Oracle.\"}";
                }
                StringBuilder sb = new StringBuilder("{\"ok\":true,\"dados\":[");
                for (int i = 0; i < lista.size(); i++) {
                    if (i > 0) sb.append(",");
                    sb.append(jsonMedicamento(lista.get(i)));
                }
                sb.append("]}");
                return sb.toString();
            }
            case "listarZerados" -> {
                List<Medicamento> lista = medCtrl.acaoBuscarProduto("%");
                if (lista == null) {
                    return "{\"ok\":false,\"erro\":\"Não foi possível consultar itens zerados no Oracle.\"}";
                }
                StringBuilder sb = new StringBuilder("{\"ok\":true,\"dados\":[");
                boolean primeiro = true;
                for (Medicamento m : lista) {
                    if (m.getQuantidadeEstoque() <= 0) {
                        if (!primeiro) sb.append(",");
                        primeiro = false;
                        sb.append(jsonMedicamento(m));
                    }
                }
                sb.append("]}");
                return sb.toString();
            }
            case "buscarClientes" -> {
                String filtro = arg(args, 0, "");
                List<Cliente> clientes = clienteCtrl.acaoBuscarClientes(filtro);
                if (clientes == null) {
                    return "{\"ok\":false,\"erro\":\"Não foi possível consultar clientes no Oracle.\"}";
                }
                StringBuilder sb = new StringBuilder("{\"ok\":true,\"dados\":[");
                for (int i = 0; i < clientes.size(); i++) {
                    Cliente c = clientes.get(i);
                    if (i > 0) sb.append(",");
                    sb.append("{\"id\":").append(c.getId())
                            .append(",\"nome\":\"").append(escaparJson(c.getNome()))
                            .append("\",\"sobrenome\":\"").append(escaparJson(c.getSobrenome()))
                            .append("\",\"login\":\"").append(escaparJson(c.getLogin()))
                            .append("\",\"perfil\":\"").append(escaparJson(c.getPerfil()))
                            .append("\",\"cpf\":\"").append(escaparJson(c.getCpf()))
                            .append("\"}");
                }
                sb.append("]}");
                return sb.toString();
            }
            case "login" -> {
                String loginInformado = arg(args, 0, "");
                String senhaInformada = arg(args, 1, "");
                String perfilInformado = arg(args, 2, "CLIENTE");
                boolean ok = clienteCtrl.acaoLogin(loginInformado, senhaInformada, perfilInformado);
                if (!ok) {
                    return "{\"ok\":false,\"erro\":\"Usuário ou Senha incorretos.\"}";
                }
                Cliente cliente = clienteCtrl.acaoBuscarPorLogin(loginInformado);
                String nomeExibicao = (cliente != null && cliente.getNome() != null && !cliente.getNome().isBlank())
                        ? cliente.getNome().trim()
                        : loginInformado.trim();
                return "{\"ok\":true,\"dados\":{\"login\":\"" + escaparJson(loginInformado.trim())
                        + "\",\"nome\":\"" + escaparJson(nomeExibicao) + "\"}}";
            }
            case "cadastro" -> {
                String cpf = arg(args, 5, null);
                boolean ok = clienteCtrl.acaoCadastrarUsuario(
                        arg(args, 0, ""),
                        arg(args, 1, ""),
                        arg(args, 2, ""),
                        arg(args, 3, ""),
                        arg(args, 4, ""),
                        cpf);
                return ok ? "{\"ok\":true,\"dados\":true}"
                        : "{\"ok\":false,\"erro\":\"Não foi possível cadastrar. Confira os dados e o login.\"}";
            }
            case "cadastrarProduto" -> {
                Medicamento m = montarMedicamento(null, args, 0);
                boolean ok = medCtrl.acaoCadastrarProduto(m);
                return ok ? "{\"ok\":true,\"dados\":true}"
                        : "{\"ok\":false,\"erro\":\"Não foi possível cadastrar o produto no Oracle.\"}";
            }
            case "atualizarProduto" -> {
                Long id = Long.parseLong(args.getFirst());
                Medicamento m = montarMedicamento(id, args, 1);
                boolean ok = medCtrl.acaoAtualizarProduto(m);
                return ok ? "{\"ok\":true,\"dados\":true}"
                        : "{\"ok\":false,\"erro\":\"Não foi possível atualizar o produto no Oracle.\"}";
            }
            case "removerProduto" -> {
                long id = Long.parseLong(args.getFirst());
                boolean ok = medCtrl.acaoRemoverProduto(id);
                return ok ? "{\"ok\":true,\"dados\":true}"
                        : "{\"ok\":false,\"erro\":\"Não foi possível remover o produto no Oracle.\"}";
            }
            case "listarCarrinho" -> {
                String usuario = arg(args, 0, "");
                List<ItemPersistido> itens = carrinhoCtrl.acaoListarCarrinho(usuario);
                if (itens == null) {
                    return "{\"ok\":false,\"erro\":\"Não foi possível consultar o carrinho no Oracle.\"}";
                }
                StringBuilder sb = new StringBuilder("{\"ok\":true,\"dados\":[");
                for (int i = 0; i < itens.size(); i++) {
                    if (i > 0) sb.append(",");
                    ItemPersistido it = itens.get(i);
                    sb.append("{\"produto\":").append(jsonMedicamento(it.medicamento()))
                            .append(",\"quantidade\":").append(it.quantidade()).append("}");
                }
                sb.append("]}");
                return sb.toString();
            }
            case "adicionarCarrinho" -> {
                String usuario = arg(args, 0, "");
                long prodId = Long.parseLong(args.get(1));
                int qtd = Integer.parseInt(args.get(2));
                boolean ok = carrinhoCtrl.acaoAdicionarItem(usuario, prodId, qtd);
                return ok ? "{\"ok\":true,\"dados\":true}"
                        : "{\"ok\":false,\"erro\":\"Não foi possível adicionar ao carrinho no Oracle.\"}";
            }
            case "removerCarrinho" -> {
                String usuario = arg(args, 0, "");
                long prodId = Long.parseLong(args.get(1));
                boolean ok = carrinhoCtrl.acaoRemoverItem(usuario, prodId);
                return ok ? "{\"ok\":true,\"dados\":true}"
                        : "{\"ok\":false,\"erro\":\"Não foi possível remover do carrinho no Oracle.\"}";
            }
            case "limparCarrinho" -> {
                String usuario = arg(args, 0, "");
                boolean ok = carrinhoCtrl.acaoLimparCarrinho(usuario);
                return ok ? "{\"ok\":true,\"dados\":true}"
                        : "{\"ok\":false,\"erro\":\"Não foi possível limpar o carrinho no Oracle.\"}";
            }
            case "confirmarCompra" -> {
                long id = Long.parseLong(args.getFirst());
                int qtd = Integer.parseInt(args.get(1));
                boolean ok = medCtrl.acaoConfirmarCompra(id, qtd);
                return ok ? "{\"ok\":true,\"dados\":true}"
                        : "{\"ok\":false,\"erro\":\"Estoque insuficiente ou falha ao confirmar compra.\"}";
            }
            case "registrarVenda" -> {
                String cliente = arg(args, 0, "Consumidor");
                String canal = arg(args, 1, "LOJA");
                double total = Double.parseDouble(arg(args, 2, "0.0").replace(",", "."));
                String resumoItens = arg(args, 3, "");
                boolean ok = vendaCtrl.acaoRegistrarVenda(cliente, canal, total, resumoItens);
                return ok ? "{\"ok\":true,\"dados\":true}"
                        : "{\"ok\":false,\"erro\":\"Não foi possível registrar a venda no banco.\"}";
            }
            case "listarHistorico" -> {
                String filtro = arg(args, 0, "").trim();
                List<String> linhas = vendaCtrl.acaoListarHistorico(filtro);
                if (linhas == null) {
                    return "{\"ok\":false,\"erro\":\"Não foi possível consultar o histórico no banco.\"}";
                }
                StringBuilder sb = new StringBuilder("{\"ok\":true,\"dados\":[");
                for (int i = 0; i < linhas.size(); i++) {
                    if (i > 0) sb.append(",");
                    String[] partes = linhas.get(i).split("\\s*\\|\\s*", 6);
                    String idStr = partes.length > 0 ? partes[0].replace("#", "").trim() : String.valueOf(i + 1);
                    String cli = partes.length > 1 ? partes[1] : "Consumidor";
                    String can = partes.length > 2 ? partes[2] : "LOJA";
                    String totStr = partes.length > 3 ? partes[3].replace("R$", "").replace(",", ".").trim() : "0.0";
                    String itn = partes.length > 4 ? partes[4] : "";
                    String dt = partes.length > 5 ? partes[5] : "";
                    sb.append("{\"id\":").append(idStr)
                            .append(",\"cliente\":\"").append(escaparJson(cli))
                            .append("\",\"canal\":\"").append(escaparJson(can))
                            .append("\",\"total\":").append(totStr)
                            .append(",\"itens\":\"").append(escaparJson(itn))
                            .append("\",\"data\":\"").append(escaparJson(dt))
                            .append("\"}");
                }
                sb.append("]}");
                return sb.toString();
            }
            case "validarMaster" -> {
                String senha = arg(args, 0, "");
                return SENHA_MASTER.equals(senha)
                        ? "{\"ok\":true,\"dados\":true}"
                        : "{\"ok\":false,\"erro\":\"Senha master inválida.\"}";
            }
            default -> {
                return "{\"ok\":false,\"erro\":\"Operação não suportada.\"}";
            }
        }
    }

    private static String arg(List<String> args, int indice, String padrao) {
        return args.size() > indice ? args.get(indice) : padrao;
    }

    private static String jsonMedicamento(Medicamento m) {
        return "{\"id\":\"" + m.getId()
                + "\",\"ean\":\"" + escaparJson(m.getEan())
                + "\",\"nome\":\"" + escaparJson(m.getNome())
                + "\",\"ativo\":\"" + escaparJson(m.getPrincipioAtivo())
                + "\",\"indicacao\":\"" + escaparJson(m.getIndicacao())
                + "\",\"preco\":" + m.getPreco()
                + ",\"quantidade\":" + m.getQuantidadeEstoque()
                + ",\"local\":\"" + escaparJson(m.getLocalizacao())
                + "\",\"receita\":" + m.isExigeReceita() + "}";
    }

    private static Medicamento montarMedicamento(Long id, List<String> args, int offset) {
        String ean = arg(args, offset, "0000000000000");
        String nome = arg(args, offset + 1, "");
        String principio = arg(args, offset + 2, "Principio ativo padrao");
        String indicacao = arg(args, offset + 3, "Uso geral");
        double preco = Double.parseDouble(arg(args, offset + 4, "0.0").replace(",", "."));
        int estoque = Integer.parseInt(arg(args, offset + 5, "0"));
        String local = arg(args, offset + 6, "Balcao Central");
        boolean receita = Boolean.parseBoolean(arg(args, offset + 7, "false"));
        return new Medicamento(id, ean, nome, principio, indicacao, preco, estoque, local, receita, false);
    }

    private static void servirArquivo(HttpExchange exchange, Path raizWeb) throws IOException {
        if (!"GET".equalsIgnoreCase(exchange.getRequestMethod())) {
            exchange.sendResponseHeaders(405, -1);
            exchange.close();
            return;
        }
        String caminho = exchange.getRequestURI().getPath();
        if ("/".equals(caminho)) caminho = "/ponte.html";
        Path destino = raizWeb.resolve(caminho.substring(1)).normalize();
        if (!destino.startsWith(raizWeb) || !Files.isRegularFile(destino)) {
            byte[] msg = "Arquivo não encontrado".getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().set("Content-Type", "text/plain; charset=utf-8");
            exchange.sendResponseHeaders(404, msg.length);
            try (OutputStream out = exchange.getResponseBody()) {
                out.write(msg);
            }
            return;
        }
        byte[] bytes = Files.readAllBytes(destino);
        exchange.getResponseHeaders().set("Content-Type", tipoMime(destino));
        exchange.sendResponseHeaders(200, bytes.length);
        try (OutputStream out = exchange.getResponseBody()) {
            out.write(bytes);
        }
    }

    private static void responderJson(HttpExchange exchange, int codigo, String json) throws IOException {
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        exchange.sendResponseHeaders(codigo, bytes.length);
        try (OutputStream out = exchange.getResponseBody()) {
            out.write(bytes);
        }
    }

    private static String tipoMime(Path arquivo) {
        String nome = arquivo.getFileName().toString().toLowerCase(Locale.ROOT);
        for (Map.Entry<String, String> entry : TIPOS_MIME.entrySet()) {
            if (nome.endsWith(entry.getKey())) return entry.getValue();
        }
        return "application/octet-stream";
    }

    private static void abrirNavegador(String url) {
        try {
            if (Desktop.isDesktopSupported() && Desktop.getDesktop().isSupported(Desktop.Action.BROWSE)) {
                Desktop.getDesktop().browse(new URI(url));
            }
        } catch (Exception ignored) { }
    }

    private static String extrairOperacao(String json) {
        Matcher m = Pattern.compile("\"operacao\"\\s*:\\s*\"([^\"]*)\"").matcher(json);
        return m.find() ? desescaparJson(m.group(1)) : "";
    }

    private static List<String> extrairArgumentos(String json) {
        List<String> lista = new ArrayList<>();
        Matcher arrayMatcher = Pattern.compile("\"argumentos\"\\s*:\\s*\\[(.*)]", Pattern.DOTALL).matcher(json);
        if (!arrayMatcher.find()) return lista;
        Matcher itemMatcher = Pattern.compile("\"((?:\\\\.|[^\"\\\\])*)\"").matcher(arrayMatcher.group(1));
        while (itemMatcher.find()) {
            lista.add(desescaparJson(itemMatcher.group(1)));
        }
        return lista;
    }

    private static String escaparJson(String texto) {
        if (texto == null) return "";
        return texto.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n").replace("\r", "");
    }

    private static String desescaparJson(String texto) {
        return texto.replace("\\\"", "\"").replace("\\\\", "\\").replace("\\n", "\n");
    }
}