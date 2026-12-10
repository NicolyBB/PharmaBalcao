package Controller;

import Model.CarrinhoService;
import Model.DAO.CarrinhoDAO;
import Model.DAO.CarrinhoDAO.ItemPersistido;
import Model.DAO.CarrinhoDAOOracle;
import Model.DAO.MedicamentoDAO;
import Model.DAO.MedicamentoDAOOracle;
import java.sql.SQLException;
import java.util.List;

/** Ponte MVC entre View/ServidorInterface e CarrinhoService. */
public class CarrinhoController {
    private final CarrinhoService carrinhoService;

    public CarrinhoController() {
        CarrinhoDAO carrinhoDAO = new CarrinhoDAOOracle();
        MedicamentoDAO medicamentoDAO = new MedicamentoDAOOracle();
        this.carrinhoService = new CarrinhoService(carrinhoDAO, medicamentoDAO);
    }

    public List<ItemPersistido> acaoListarCarrinho(String loginUsuario) {
        try {
            return carrinhoService.listar(loginUsuario);
        } catch (IllegalArgumentException | SQLException e) {
            System.out.println("Erro ao consultar carrinho: " + e.getMessage());
            return null;
        }
    }

    public boolean acaoAdicionarItem(String loginUsuario, long medicamentoId, int quantidade) {
        try {
            carrinhoService.adicionarItem(loginUsuario, medicamentoId, quantidade);
            return true;
        } catch (IllegalArgumentException | SQLException e) {
            System.out.println("Erro ao adicionar ao carrinho: " + e.getMessage());
            return false;
        }
    }

    public boolean acaoRemoverItem(String loginUsuario, long medicamentoId) {
        try {
            carrinhoService.removerItem(loginUsuario, medicamentoId);
            return true;
        } catch (IllegalArgumentException | SQLException e) {
            System.out.println("Erro ao remover do carrinho: " + e.getMessage());
            return false;
        }
    }

    public boolean acaoLimparCarrinho(String loginUsuario) {
        try {
            carrinhoService.limpar(loginUsuario);
            return true;
        } catch (IllegalArgumentException | SQLException e) {
            System.out.println("Erro ao limpar carrinho: " + e.getMessage());
            return false;
        }
    }
}