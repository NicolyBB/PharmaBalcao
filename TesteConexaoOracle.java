import Model.DAO.ConexaoOracle;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;

// Testa a conexão ao banco
public class TesteConexaoOracle {
    public static void main(String[] args) {
        try (Connection conexao = ConexaoOracle.conectar();
             Statement comando = conexao.createStatement();
             ResultSet resultado = comando.executeQuery(
                     "SELECT SYS_CONTEXT('USERENV','DB_NAME'), SYS_CONTEXT('USERENV','SERVICE_NAME') FROM dual")) {
            if (resultado.next()) {
                System.out.println("Conexão Bem Sucedida.");
                System.out.println("Banco: " + resultado.getString(1));
                System.out.println("Serviço: " + resultado.getString(2));
            }
        } catch (Exception e) {
            System.err.println("Não foi possível conectar ao Banco de Dados: " + e.getMessage());
            System.err.println("Confira se a instância, listener, credenciais estão devidamente configurados.");
            System.exit(1);
        }
    }
}
