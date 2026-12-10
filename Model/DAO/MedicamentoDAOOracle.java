package Model.DAO;

import Model.Medicamento;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

/** Pesquisa, gerencia e atualiza estoque de produtos na tabela TB_PRODUTOS do Oracle. */
public class MedicamentoDAOOracle implements MedicamentoDAO {
    @Override
    public List<Medicamento> buscarPorNomeOuId(String termo) throws SQLException {
        List<Medicamento> produtos = new ArrayList<>();
        String sql = "SELECT id, ean, nome, principio_ativo, indicacao, preco, "
                + "NVL(quantidade_estoque, 0) AS quantidade_estoque, "
                + "NVL(localizacao, 'Balcao Central') AS localizacao, "
                + "exige_receita, NVL(eh_equipamento_locacao, 0) AS eh_equipamento_locacao "
                + "FROM TB_PRODUTOS WHERE NVL(ativo, 1) = 1 "
                + "AND (UPPER(nome) LIKE UPPER(?) "
                + "     OR UPPER(NVL(principio_ativo, '')) LIKE UPPER(?) "
                + "     OR UPPER(NVL(indicacao, '')) LIKE UPPER(?) "
                + "     OR TO_CHAR(id) = ? "
                + "     OR ean = ?) "
                + "ORDER BY nome";
        Connection conexao = null;
        PreparedStatement comando = null;
        ResultSet resultado = null;
        try {
            conexao = ConexaoOracle.conectar();
            comando = conexao.prepareStatement(sql);
            String limpo = termo == null ? "" : termo.trim();
            String likeTermo = "%" + limpo + "%";
            comando.setString(1, likeTermo);
            comando.setString(2, likeTermo);
            comando.setString(3, likeTermo);
            comando.setString(4, limpo);
            comando.setString(5, limpo);
            resultado = comando.executeQuery();
            while (resultado.next()) {
                produtos.add(new Medicamento(
                        resultado.getLong("id"),
                        resultado.getString("ean"),
                        resultado.getString("nome"),
                        resultado.getString("principio_ativo"),
                        resultado.getString("indicacao"),
                        resultado.getDouble("preco"),
                        resultado.getInt("quantidade_estoque"),
                        resultado.getString("localizacao"),
                        resultado.getInt("exige_receita") == 1,
                        resultado.getInt("eh_equipamento_locacao") == 1));
            }
            return produtos;
        } finally {
            fecharSilenciosamente(resultado, comando, conexao);
        }
    }

    @Override
    public void cadastrar(Medicamento m) throws SQLException {
        String sql = "INSERT INTO TB_PRODUTOS (ean, nome, principio_ativo, indicacao, preco, "
                + "quantidade_estoque, localizacao, exige_receita, eh_equipamento_locacao, ativo) "
                + "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)";
        Connection conexao = null;
        PreparedStatement comando = null;
        try {
            conexao = ConexaoOracle.conectar();
            comando = conexao.prepareStatement(sql);
            comando.setString(1, m.getEan());
            comando.setString(2, m.getNome().trim());
            comando.setString(3, m.getPrincipioAtivo());
            comando.setString(4, m.getIndicacao());
            comando.setDouble(5, m.getPreco());
            comando.setInt(6, m.getQuantidadeEstoque());
            comando.setString(7, m.getLocalizacao());
            comando.setInt(8, m.isExigeReceita() ? 1 : 0);
            comando.setInt(9, m.isEhEquipamentoLocacao() ? 1 : 0);
            comando.executeUpdate();
        } finally {
            fecharSilenciosamente(null, comando, conexao);
        }
    }

    @Override
    public boolean atualizar(Medicamento m) throws SQLException {
        if (m.getId() == null) return false;
        String sql = "UPDATE TB_PRODUTOS SET ean = ?, nome = ?, principio_ativo = ?, indicacao = ?, "
                + "preco = ?, quantidade_estoque = ?, localizacao = ?, "
                + "exige_receita = ?, eh_equipamento_locacao = ? "
                + "WHERE id = ? AND NVL(ativo, 1) = 1";
        Connection conexao = null;
        PreparedStatement comando = null;
        try {
            conexao = ConexaoOracle.conectar();
            comando = conexao.prepareStatement(sql);
            comando.setString(1, m.getEan());
            comando.setString(2, m.getNome().trim());
            comando.setString(3, m.getPrincipioAtivo());
            comando.setString(4, m.getIndicacao());
            comando.setDouble(5, m.getPreco());
            comando.setInt(6, m.getQuantidadeEstoque());
            comando.setString(7, m.getLocalizacao());
            comando.setInt(8, m.isExigeReceita() ? 1 : 0);
            comando.setInt(9, m.isEhEquipamentoLocacao() ? 1 : 0);
            comando.setLong(10, m.getId());
            return comando.executeUpdate() > 0;
        } finally {
            fecharSilenciosamente(null, comando, conexao);
        }
    }

    @Override
    public boolean remover(long id) throws SQLException {
        String sql = "UPDATE TB_PRODUTOS SET ativo = 0 WHERE id = ? AND NVL(ativo, 1) = 1";
        Connection conexao = null;
        PreparedStatement comando = null;
        try {
            conexao = ConexaoOracle.conectar();
            comando = conexao.prepareStatement(sql);
            comando.setLong(1, id);
            return comando.executeUpdate() > 0;
        } finally {
            fecharSilenciosamente(null, comando, conexao);
        }
    }

    @Override
    public void confirmarCompra(long id, int quantidade) throws SQLException {
        String sql = "UPDATE TB_PRODUTOS SET quantidade_estoque = quantidade_estoque - ? "
                + "WHERE id = ? AND NVL(ativo, 1) = 1 AND NVL(quantidade_estoque, 0) >= ?";
        Connection conexao = null;
        PreparedStatement comando = null;
        boolean autoCommitOriginal = true;
        try {
            conexao = ConexaoOracle.conectar();
            autoCommitOriginal = conexao.getAutoCommit();
            conexao.setAutoCommit(false);
            comando = conexao.prepareStatement(sql);
            comando.setInt(1, quantidade);
            comando.setLong(2, id);
            comando.setInt(3, quantidade);
            if (comando.executeUpdate() == 0) {
                conexao.rollback();
                throw new SQLException("Estoque insuficiente ou produto inativo (ID " + id + ").");
            }
            conexao.commit();
        } catch (SQLException e) {
            if (conexao != null) {
                try { conexao.rollback(); } catch (SQLException ignored) { }
            }
            throw e;
        } finally {
            if (conexao != null) {
                try { conexao.setAutoCommit(autoCommitOriginal); } catch (SQLException ignored) { }
            }
            fecharSilenciosamente(null, comando, conexao);
        }
    }

    private void fecharSilenciosamente(ResultSet rs, PreparedStatement ps, Connection conn) {
        if (rs != null) { try { rs.close(); } catch (SQLException ignored) { } }
        if (ps != null) { try { ps.close(); } catch (SQLException ignored) { } }
        if (conn != null) { try { conn.close(); } catch (SQLException ignored) { } }
    }
}