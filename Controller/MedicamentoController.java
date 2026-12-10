package Controller;

import Model.Medicamento;
import Model.MedicamentoService;
import Model.DAO.MedicamentoDAO;
import Model.DAO.MedicamentoDAOOracle;
import java.sql.SQLException;
import java.util.List;

// Recebe ações da ‘interface’/View e encaminha ao serviço de medicamentos.
public class MedicamentoController {
    private final MedicamentoService medicamentoService;

    public MedicamentoController() {
        MedicamentoDAO dao = new MedicamentoDAOOracle();
        this.medicamentoService = new MedicamentoService(dao);
    }

    // Retorna null somente quando ocorreu erro de conexão/SQL.
    public List<Medicamento> acaoBuscarProduto(String termo) {
        try {
            return medicamentoService.buscarProdutos(termo);
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
            return List.of();
        } catch (SQLException e) {
            System.out.println("Erro na consulta de medicamento: " + e.getMessage());
            return null;
        }
    }

    public boolean acaoCadastrarProduto(Medicamento medicamento) {
        try {
            medicamentoService.cadastrarProduto(medicamento);
            return true;
        } catch (IllegalArgumentException | SQLException e) {
            System.out.println("Erro ao cadastrar produto: " + e.getMessage());
            return false;
        }
    }

    public boolean acaoAtualizarProduto(Medicamento medicamento) {
        try {
            return medicamentoService.atualizarProduto(medicamento);
        } catch (IllegalArgumentException | SQLException e) {
            System.out.println("Erro ao atualizar produto: " + e.getMessage());
            return false;
        }
    }

    public boolean acaoRemoverProduto(long id) {
        try {
            return medicamentoService.removerProduto(id);
        } catch (IllegalArgumentException | SQLException e) {
            System.out.println("Erro ao remover produto: " + e.getMessage());
            return false;
        }
    }

    public boolean acaoConfirmarCompra(long id, int quantidade) {
        try {
            medicamentoService.confirmarCompra(id, quantidade);
            return true;
        } catch (IllegalArgumentException | SQLException e) {
            System.out.println("Erro ao confirmar compra/reserva: " + e.getMessage());
            return false;
        }
    }
}