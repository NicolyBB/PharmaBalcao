package Controller;

import Model.Cliente;
import Model.ClienteService;
import Model.DAO.ClienteDAO;
import Model.DAO.ClienteDAOOracle;
import java.sql.SQLException;
import java.util.List;

/** Faz a ponte entre a interface e as regras de cadastro/autenticação. */
public class ClienteController {
    private final ClienteService clienteService;

    public ClienteController() {
        ClienteDAO dao = new ClienteDAOOracle();
        this.clienteService = new ClienteService(dao);
    }

    public boolean acaoCadastrarUsuario(String nome, String sobrenome, String login,
                                        String senha, String confirmacao, String cpf) {
        try {
            clienteService.cadastrarUsuario(nome, sobrenome, login, senha, confirmacao, cpf);
            return true;
        } catch (IllegalArgumentException e) {
            System.out.println("Cadastro não realizado: " + e.getMessage());
            return false;
        } catch (SQLException e) {
            System.out.println("Erro no cadastro: " + mensagemBanco(e));
            return false;
        } catch (Exception e) {
            System.out.println("Erro no cadastro: " + e.getMessage());
            return false;
        }
    }

    public boolean acaoLogin(String login, String senha, String tipo) {
        String perfil = normalizarPerfil(tipo);
        try {
            return clienteService.autenticar(login, senha, perfil);
        } catch (SQLException e) {
            System.out.println("Erro de consulta: " + mensagemBanco(e));
            return false;
        }
    }

    public Cliente acaoBuscarPorLogin(String login) {
        try {
            return clienteService.buscarPorLogin(login);
        } catch (SQLException e) {
            System.out.println("Erro ao buscar usuário: " + mensagemBanco(e));
            return null;
        }
    }

    public List<Cliente> acaoBuscarClientes(String filtro) {
        try {
            return clienteService.buscarClientes(filtro);
        } catch (SQLException e) {
            System.out.println("Erro ao buscar clientes: " + mensagemBanco(e));
            return null;
        }
    }

    private String normalizarPerfil(String tipo) {
        if (tipo != null && (tipo.equalsIgnoreCase("ADMIN") || tipo.equalsIgnoreCase("ADMINISTRATIVO"))) {
            return "ADMIN";
        }
        return "CLIENTE";
    }

    private String mensagemBanco(SQLException e) {
        String msg = e.getMessage();
        if (msg == null) return "Desculpe, nosso banco de dados está em manutenção no momento.";
        return msg;
    }
}