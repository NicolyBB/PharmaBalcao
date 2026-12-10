package Model.DAO;

import java.sql.SQLException;
import java.util.List;

/** Contrato de persistência para registro e consulta de vendas/pedidos no Oracle. */
public interface VendaDAO {
    void registrarVenda(String clienteLogin, String canal, double valorTotal, String itensResumo) throws SQLException;
    List<String> listarHistorico(String filtro) throws SQLException;
}