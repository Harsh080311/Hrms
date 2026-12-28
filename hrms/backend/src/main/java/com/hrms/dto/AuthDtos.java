package com.hrms.dto;

import com.hrms.entity.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record RegisterRequest(
            @NotBlank @Size(max = 80) String firstName,
            @NotBlank @Size(max = 80) String lastName,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6, max = 100) String password,
            String phone
    ) {}

    public record AuthResponse(
            String token,
            Long userId,
            Long employeeId,
            String email,
            String fullName,
            Role role,
            String employeeCode,
            String departmentName,
            String designationTitle
    ) {}

    public record ChangePasswordRequest(
            @NotBlank String currentPassword,
            @NotBlank @Size(min = 6, max = 100) String newPassword
    ) {}
}
