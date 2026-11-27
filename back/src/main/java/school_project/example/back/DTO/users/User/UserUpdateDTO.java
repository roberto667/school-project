package school_project.example.back.DTO.users.User;

import jakarta.validation.constraints.Email;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Define os dados de atualização de usuário aceitos pela API, separados do modelo persistido.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UserUpdateDTO {

    private String firstName;

    private String lastName;

    @Email(message = "Email inválido")
    private String email;
}