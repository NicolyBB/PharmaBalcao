package Model.DAO;

import Model.Medicamento;
import java.sql.SQLException;
import java.util.List;

// Contrato para CRUD e confirma��o de compra/reserva de medicamentos/produtos.
public interface MedicamentoDAO {
    List<Medicamento> buscarPorNomeOuId(String termo) throws SQLException;
    void cadastrar(Medicamento medicamento) throws SQLException;
    boolean atualizar(Medicamento medicamento) throws SQLException;
    boolean remover(long id) throws SQLException;
    void confirmarCompra(long id, int quantidade) throws SQLException;
}