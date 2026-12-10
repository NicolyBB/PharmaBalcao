package Model;

import Model.DAO.MedicamentoDAO;
import java.sql.SQLException;
import java.util.List;

// Valida operações de catálogo e estoque antes de encaminhá-las ao DAO.
public class MedicamentoService {
    private final MedicamentoDAO medicamentoDAO;

    public MedicamentoService(MedicamentoDAO medicamentoDAO) {
        this.medicamentoDAO = medicamentoDAO;
    }

    public List<Medicamento> buscarProdutos(String termo) throws SQLException {
        if (termo == null || termo.trim().isEmpty()) {
            throw new IllegalArgumentException("Digite o nome ou o ID do produto.");
        }
        return medicamentoDAO.buscarPorNomeOuId(termo.trim());
    }

    public void cadastrarProduto(Medicamento medicamento) throws SQLException {
        validarMedicamento(medicamento);
        medicamentoDAO.cadastrar(medicamento);
    }

    public boolean atualizarProduto(Medicamento medicamento) throws SQLException {
        if (medicamento == null || medicamento.getId() == null || medicamento.getId() <= 0) {
            throw new IllegalArgumentException("Informe um ID válido para atualizar o produto.");
        }
        validarMedicamento(medicamento);
        return medicamentoDAO.atualizar(medicamento);
    }

    public boolean removerProduto(long id) throws SQLException {
        if (id <= 0) {
            throw new IllegalArgumentException("Informe um ID válido para remover o produto.");
        }
        return medicamentoDAO.remover(id);
    }

    public void confirmarCompra(long id, int quantidade) throws SQLException {
        if (id <= 0) {
            throw new IllegalArgumentException("Produto inválido para confirmação.");
        }
        if (quantidade <= 0) {
            throw new IllegalArgumentException("A quantidade deve ser maior que zero.");
        }
        medicamentoDAO.confirmarCompra(id, quantidade);
    }

    private void validarMedicamento(Medicamento m) {
        if (m == null || m.getNome() == null || m.getNome().trim().isEmpty()) {
            throw new IllegalArgumentException("O nome do produto é obrigatório.");
        }
        if (m.getPreco() <= 0) {
            throw new IllegalArgumentException("O preço deve ser maior que zero.");
        }
        if (m.getQuantidadeEstoque() < 0) {
            throw new IllegalArgumentException("A quantidade em estoque não pode ser negativa.");
        }
    }
}