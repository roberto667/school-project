package school_project.example.back.Exception;

/**
 * Sinaliza que o recurso solicitado não foi encontrado.
 */
public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String message) {
        super(message);
    }
}