package Model.DAO;

import Model.Cliente;
import java.sql.SQLException;
import java.util.List;

/** Contrato de persistência, consulta e autenticação de usuários. */
public interface ClienteDAO {
    boolean existeLogin(String login) throws SQLException;
    void cadastrarUsuario(String nome, String sobrenome, String login, String senha, String cpf) throws SQLException;
    boolean autenticar(String login, String senha, String perfil) throws SQLException;
    Cliente buscarPorLogin(String login) throws SQLException;
    List<Cliente> buscarClientes(String filtro) throws SQLException;
}