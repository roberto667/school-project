package school_project.example.back.Exception;

/**
 * Sinaliza dados de entrada incompatíveis com as regras da aplicação.
 */
public class InvalidDataException extends RuntimeException {

    public InvalidDataException(String message) {
        super(message);
    }
}