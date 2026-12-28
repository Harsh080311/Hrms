package com.hrms.dto;

import com.hrms.entity.enums.EmployeeStatus;
import com.hrms.entity.enums.EmploymentType;
import com.hrms.entity.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;
import java.time.LocalDate;

public class EmployeeDtos {

    public record EmployeeRequest(
            String employeeCode,
            @NotBlank String firstName,
            @NotBlank String lastName,
            @NotBlank @Email String email,
            String phone,
            LocalDate dateOfBirth,
            String gender,
            String address,
            Long departmentId,
            Long designationId,
            Long managerId,
            EmploymentType employmentType,
            LocalDate hireDate,
            BigDecimal baseSalary,
            EmployeeStatus status,
            Role role,
            String password
    ) {}

    public record EmployeeResponse(
            Long id,
            String employeeCode,
            String firstName,
            String lastName,
            String fullName,
            String email,
            String phone,
            LocalDate dateOfBirth,
            String gender,
            String address,
            Long departmentId,
            String departmentName,
            Long designationId,
            String designationTitle,
            Long managerId,
            String managerName,
            EmploymentType employmentType,
            LocalDate hireDate,
            BigDecimal baseSalary,
            EmployeeStatus status,
            Role role
    ) {}
}
