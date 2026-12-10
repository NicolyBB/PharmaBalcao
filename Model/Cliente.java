package Model;

/** Representa um usuário autenticado ou listado no sistema; a senha não fica armazenada neste objeto. */
public class Cliente {
    private final Long id;
    private final String nome;
    private final String sobrenome;
    private final String login;
    private final String perfil;
    private final String cpf;

    public Cliente(Long id, String nome, String sobrenome, String login, String perfil, String cpf) {
        this.id = id;
        this.nome = nome;
        this.sobrenome = sobrenome;
        this.login = login;
        this.perfil = perfil;
        this.cpf = cpf;
    }

    public Long getId() { return id; }
    public String getNome() { return nome; }
    public String getSobrenome() { return sobrenome; }
    public String getLogin() { return login; }
    public String getPerfil() { return perfil; }
    public String getCpf() { return cpf; }
}