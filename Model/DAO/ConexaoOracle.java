package Model.DAO;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

// Centraliza as configurações de acesso ao Oracle.
public final class ConexaoOracle {
    private static final String URL_PADRAO = "jdbc:oracle:thin:@//localhost:1521/XEPDB1";
    private static final String USUARIO_PADRAO = "PHARMABALCAO";
    private static final String SENHA_PADRAO = "PHARMABALCAO";

    private ConexaoOracle() { }

    public static Connection conectar() throws SQLException {
        String url = variavel("PHARMA_DB_URL", URL_PADRAO);
        String usuario = variavel("PHARMA_DB_USER", USUARIO_PADRAO);
        String senha = variavel("PHARMA_DB_PASSWORD", SENHA_PADRAO);
        return DriverManager.getConnection(url, usuario, senha);
    }

    private static String variavel(String nome, String padrao) {
        String valor = System.getenv(nome);
        return valor == null || valor.isBlank() ? padrao : valor.trim();
    }
}
