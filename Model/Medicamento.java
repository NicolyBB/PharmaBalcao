package Model;

/** Produto/medicamento devolvido pela pesquisa ou enviado para cadastro/atualização. */
public class Medicamento {
    private final Long id;
    private final String ean;
    private final String nome;
    private final String principioAtivo;
    private final String indicacao;
    private final double preco;
    private final int quantidadeEstoque;
    private final String localizacao;
    private final boolean exigeReceita;
    private final boolean ehEquipamentoLocacao;

    public Medicamento(Long id, String ean, String nome, String principioAtivo, String indicacao,
                       double preco, int quantidadeEstoque, String localizacao,
                       boolean exigeReceita, boolean ehEquipamentoLocacao) {
        this.id = id;
        this.ean = (ean == null || ean.isBlank()) ? "0000000000000" : ean.trim();
        this.nome = nome;
        this.principioAtivo = (principioAtivo == null || principioAtivo.isBlank()) ? "Principio ativo padrao" : principioAtivo.trim();
        this.indicacao = (indicacao == null || indicacao.isBlank()) ? "Uso geral" : indicacao.trim();
        this.preco = preco;
        this.quantidadeEstoque = Math.max(0, quantidadeEstoque);
        this.localizacao = (localizacao == null || localizacao.isBlank()) ? "Balcao Central" : localizacao.trim();
        this.exigeReceita = exigeReceita;
        this.ehEquipamentoLocacao = ehEquipamentoLocacao;
    }

    public Long getId() { return id; }
    public String getEan() { return ean; }
    public String getNome() { return nome; }
    public String getPrincipioAtivo() { return principioAtivo; }
    public String getIndicacao() { return indicacao; }
    public double getPreco() { return preco; }
    public int getQuantidadeEstoque() { return quantidadeEstoque; }
    public String getLocalizacao() { return localizacao; }
    public boolean isExigeReceita() { return exigeReceita; }
    public boolean isEhEquipamentoLocacao() { return ehEquipamentoLocacao; }
}