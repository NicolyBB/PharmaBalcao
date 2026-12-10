package Model.DAO;

import Model.Cliente;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

/** Implementação Oracle do DAO de usuários. */
public class ClienteDAOOracle implements ClienteDAO {
    private static final String DDL_CPF = """
            BEGIN
              EXECUTE IMMEDIATE 'ALTER TABLE TB_USUARIOS ADD (cpf VARCHAR2(14))';
            EXCEPTION WHEN OTHERS THEN
              IF SQLCODE != -1430 THEN RAISE; END IF;
            END;
            """;

    @Override
    public boolean existeLogin(String login) throws SQLException {
        String sql = "SELECT 1 FROM TB_USUARIOS WHERE UPPER(login) = UPPER(?)";
        Connection conexao = null;
        PreparedStatement comando = null;
        ResultSet resultado = null;
        try {
            conexao = ConexaoOracle.conectar();
            comando = conexao.prepareStatement(sql);
            comando.setString(1, login.trim());
            resultado = comando.executeQuery();
            return resultado.next();
        } finally {
            fechar(resultado, comando, conexao);
        }
    }

    @Override
    public void cadastrarUsuario(String nome, String sobrenome, String login, String senha, String cpf)
            throws SQLException {
        String sql = "INSERT INTO TB_USUARIOS (nome, sobrenome, login, senha, tipo_perfil, cpf) "
                + "VALUES (?, ?, ?, ?, 'CLIENTE', ?)";
        Connection conexao = null;
        PreparedStatement ddl = null;
        PreparedStatement comando = null;
        try {
            conexao = ConexaoOracle.conectar();
            ddl = conexao.prepareStatement(DDL_CPF);
            ddl.execute();

            comando = conexao.prepareStatement(sql);
            comando.setString(1, nome.trim());
            comando.setString(2, sobrenome.trim());
            comando.setString(3, login.trim());
            comando.setString(4, senha);
            String cpfLimpo = (cpf == null || cpf.trim().isEmpty()) ? null : cpf.trim();
            comando.setString(5, cpfLimpo);
            comando.executeUpdate();
        } finally {
            if (ddl != null) { try { ddl.close(); } catch (SQLException ignored) { } }
            fechar(null, comando, conexao);
        }
    }

    @Override
    public boolean autenticar(String login, String senha, String perfil) throws SQLException {
        String sql = "SELECT 1 FROM TB_USUARIOS "
                + "WHERE UPPER(login) = UPPER(?) AND senha = ? AND UPPER(tipo_perfil) = ?";
        Connection conexao = null;
        PreparedStatement comando = null;
        ResultSet resultado = null;
        try {
            conexao = ConexaoOracle.conectar();
            comando = conexao.prepareStatement(sql);
            comando.setString(1, login.trim());
            comando.setString(2, senha);
            comando.setString(3, perfil.trim().toUpperCase());
            resultado = comando.executeQuery();
            return resultado.next();
        } finally {
            fechar(resultado, comando, conexao);
        }
    }

    @Override
    public Cliente buscarPorLogin(String login) throws SQLException {
        String sql = "SELECT id, nome, sobrenome, login, tipo_perfil, NVL(cpf, '') AS cpf "
                + "FROM TB_USUARIOS WHERE UPPER(login) = UPPER(?)";
        Connection conexao = null;
        PreparedStatement ddl = null;
        PreparedStatement comando = null;
        ResultSet resultado = null;
        try {
            conexao = ConexaoOracle.conectar();
            ddl = conexao.prepareStatement(DDL_CPF);
            ddl.execute();

            comando = conexao.prepareStatement(sql);
            comando.setString(1, login.trim());
            resultado = comando.executeQuery();
            if (resultado.next()) {
                return new Cliente(
                        resultado.getLong("id"),
                        resultado.getString("nome"),
                        resultado.getString("sobrenome"),
                        resultado.getString("login"),
                        resultado.getString("tipo_perfil"),
                        resultado.getString("cpf"));
            }
            return null;
        } finally {
            if (ddl != null) { try { ddl.close(); } catch (SQLException ignored) { } }
            fechar(resultado, comando, conexao);
        }
    }

    @Override
    public List<Cliente> buscarClientes(String filtro) throws SQLException {
        String sql = "SELECT id, nome, sobrenome, login, tipo_perfil, NVL(cpf, '') AS cpf "
                + "FROM TB_USUARIOS "
                + "WHERE UPPER(NVL(cpf, '')) LIKE UPPER(?) "
                + "   OR UPPER(nome) LIKE UPPER(?) "
                + "   OR UPPER(sobrenome) LIKE UPPER(?) "
                + "   OR UPPER(login) LIKE UPPER(?) "
                + "ORDER BY nome, sobrenome";
        List<Cliente> lista = new ArrayList<>();
        Connection conexao = null;
        PreparedStatement ddl = null;
        PreparedStatement comando = null;
        ResultSet resultado = null;
        try {
            conexao = ConexaoOracle.conectar();
            ddl = conexao.prepareStatement(DDL_CPF);
            ddl.execute();

            comando = conexao.prepareStatement(sql);
            String termo = "%" + (filtro == null ? "" : filtro.trim()) + "%";
            comando.setString(1, termo);
            comando.setString(2, termo);
            comando.setString(3, termo);
            comando.setString(4, termo);
            resultado = comando.executeQuery();
            while (resultado.next()) {
                lista.add(new Cliente(
                        resultado.getLong("id"),
                        resultado.getString("nome"),
                        resultado.getString("sobrenome"),
                        resultado.getString("login"),
                        resultado.getString("tipo_perfil"),
                        resultado.getString("cpf")));
            }
            return lista;
        } finally {
            if (ddl != null) { try { ddl.close(); } catch (SQLException ignored) { } }
            fechar(resultado, comando, conexao);
        }
    }

    private void fechar(ResultSet rs, PreparedStatement ps, Connection conn) {
        if (rs != null) { try { rs.close(); } catch (SQLException ignored) { } }
        if (ps != null) { try { ps.close(); } catch (SQLException ignored) { } }
        if (conn != null) { try { conn.close(); } catch (SQLException ignored) { } }
    }
}