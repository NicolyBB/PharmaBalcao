package Model;

import Model.DAO.CarrinhoDAO;
import Model.DAO.CarrinhoDAO.ItemPersistido;
import Model.DAO.MedicamentoDAO;
import java.sql.SQLException;
import java.util.List;

/** Regras de negócio para o carrinho/reserva persistente por usuário. */
public class CarrinhoService {
    private final CarrinhoDAO carrinhoDAO;
    private final MedicamentoDAO medicamentoDAO;

    public CarrinhoService(CarrinhoDAO carrinhoDAO, MedicamentoDAO medicamentoDAO) {
        this.carrinhoDAO = carrinhoDAO;
        this.medicamentoDAO = medicamentoDAO;
    }

    public List<ItemPersistido> listar(String loginUsuario) throws SQLException {
        validarUsuario(loginUsuario);
        return carrinhoDAO.listarPorUsuario(loginUsuario.trim());
    }

    public void adicionarItem(String loginUsuario, long medicamentoId, int quantidade) throws SQLException {
        validarUsuario(loginUsuario);
        if (medicamentoId <= 0 || quantidade <= 0) {
            throw new IllegalArgumentException("Produto ou quantidade inválidos.");
        }
        List<Medicamento> encontrados = medicamentoDAO.buscarPorNomeOuId(String.valueOf(medicamentoId));
        Medicamento prod = encontrados == null ? null : encontrados.stream()
                                                        .filter(m -> m.getId() != null && m.getId() == medicamentoId)
                                                        .findFirst().orElse(null);
        if (prod == null) {
            throw new IllegalArgumentException("Produto não encontrado ou inativo.");
        }
        int jaNoCarrinho = carrinhoDAO.listarPorUsuario(loginUsuario.trim()).stream()
                .filter(i -> i.medicamento().getId() != null && i.medicamento().getId() == medicamentoId)
                .mapToInt(ItemPersistido::quantidade).sum();
        if (jaNoCarrinho + quantidade > prod.getQuantidadeEstoque()) {
            throw new IllegalArgumentException("Quantidade excede o estoque disponível (" + prod.getQuantidadeEstoque() + ").");
        }
        carrinhoDAO.adicionarOuSomar(loginUsuario.trim(), medicamentoId, quantidade);
    }

    public void removerItem(String loginUsuario, long medicamentoId) throws SQLException {
        validarUsuario(loginUsuario);
        if (medicamentoId <= 0) {
            throw new IllegalArgumentException("ID de produto inválido.");
        }
        carrinhoDAO.removerItem(loginUsuario.trim(), medicamentoId);
    }

    public void limpar(String loginUsuario) throws SQLException {
        validarUsuario(loginUsuario);
        carrinhoDAO.limparCarrinho(loginUsuario.trim());
    }

    private void validarUsuario(String loginUsuario) {
        if (loginUsuario == null || loginUsuario.trim().isEmpty()) {
            throw new IllegalArgumentException("Usuário não autenticado.");
        }
    }
}