package Model.DAO;

import Model.Medicamento;
import java.sql.SQLException;
import java.util.List;

/** Contrato de persistência do carrinho/reserva por usuário no banco Oracle. */
public interface CarrinhoDAO {
    record ItemPersistido(Medicamento medicamento, int quantidade) { }

    List<ItemPersistido> listarPorUsuario(String loginUsuario) throws SQLException;
    void adicionarOuSomar(String loginUsuario, long medicamentoId, int quantidade) throws SQLException;
    void removerItem(String loginUsuario, long medicamentoId) throws SQLException;
    void limparCarrinho(String loginUsuario) throws SQLException;
}