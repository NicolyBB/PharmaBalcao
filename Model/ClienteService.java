package Model;

import Model.DAO.ClienteDAO;
import java.sql.SQLException;
import java.util.List;

/** Regras básicas de cadastro, consulta e login, separadas da interface e do SQL. */
public class ClienteService {
    private final ClienteDAO clienteDAO;

    public ClienteService(ClienteDAO clienteDAO) {
        this.clienteDAO = clienteDAO;
    }

    public void cadastrarUsuario(String nome, String sobrenome, String login,
                                 String senha, String confirmacao, String cpf) throws Exception {
        if (vazio(nome) || vazio(sobrenome) || vazio(login) || vazio(senha) || vazio(confirmacao)) {
            throw new IllegalArgumentException("Preencha todos os campos.");
        }
        if (!senha.equals(confirmacao)) {
            throw new IllegalArgumentException("As senhas não conferem.");
        }
        if (senha.length() < 6) {
            throw new IllegalArgumentException("A senha precisa ter pelo menos 6 caracteres.");
        }
        if (clienteDAO.existeLogin(login)) {
            throw new IllegalArgumentException("Este login já está cadastrado.");
        }
        clienteDAO.cadastrarUsuario(nome, sobrenome, login, senha, cpf);
    }

    public boolean autenticar(String login, String senha, String perfil) throws SQLException {
        if (vazio(login) || vazio(senha)) return false;
        return clienteDAO.autenticar(login, senha, perfil);
    }

    public Cliente buscarPorLogin(String login) throws SQLException {
        if (vazio(login)) return null;
        return clienteDAO.buscarPorLogin(login);
    }

    public List<Cliente> buscarClientes(String filtro) throws SQLException {
        return clienteDAO.buscarClientes(filtro);
    }

    private boolean vazio(String valor) {
        return valor == null || valor.trim().isEmpty();
    }
}