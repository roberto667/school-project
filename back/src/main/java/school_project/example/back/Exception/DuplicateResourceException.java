package school_project.example.back.Exception;

/**
 * Sinaliza conflito quando uma operação tenta criar um recurso que já existe.
 */
public class DuplicateResourceException extends RuntimeException {
    public DuplicateResourceException(String message) {
        super(message);
    }
}