package school_project.example.back.Exception;

/**
 * Sinaliza falha de autenticação por credenciais inválidas.
 */
public class InvalidCredentialsException extends RuntimeException {

    public InvalidCredentialsException(String message) {
        super(message);
    }
}