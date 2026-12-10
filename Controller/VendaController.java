package Controller;

import Model.DAO.VendaDAO;
import Model.DAO.VendaDAOOracle;
import java.sql.SQLException;
import java.util.List;

/** Coordena o registro e a consulta de vendas/pedidos entre a View/API e o VendaDAO. */
public class VendaController {
    private final VendaDAO vendaDAO;

    public VendaController() {
        this.vendaDAO = new VendaDAOOracle();
    }

    public boolean acaoRegistrarVenda(String clienteLogin, String canal, double valorTotal, String itensResumo) {
        try {
            if (valorTotal <= 0) {
                System.out.println("Valor total da venda deve ser maior que zero.");
                return false;
            }
            vendaDAO.registrarVenda(clienteLogin, canal, valorTotal, itensResumo);
            return true;
        } catch (SQLException e) {
            System.out.println("Erro ao registrar venda no banco: " + e.getMessage());
            return false;
        }
    }

    public List<String> acaoListarHistorico(String filtro) {
        try {
            return vendaDAO.listarHistorico(filtro);
        } catch (SQLException e) {
            System.out.println("Erro ao consultar histórico de vendas: " + e.getMessage());
            return null;
        }
    }
}