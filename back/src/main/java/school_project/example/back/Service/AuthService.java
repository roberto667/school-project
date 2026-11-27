package school_project.example.back.Service;

import school_project.example.back.DTO.Login.LoginRequestDTO;
import school_project.example.back.DTO.Login.LoginResponseDTO;

/**
 * Define o contrato das operações de autenticação, mantendo as regras de negócio independentes dos endpoints HTTP.
 */
public interface AuthService {
    LoginResponseDTO login(LoginRequestDTO loginRequestDTO);
}