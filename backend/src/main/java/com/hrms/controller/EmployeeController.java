package com.hrms.controller;

import com.hrms.dto.EmployeeDtos.EmployeeRequest;
import com.hrms.dto.EmployeeDtos.EmployeeResponse;
import com.hrms.entity.*;
import com.hrms.entity.enums.EmployeeStatus;
import com.hrms.entity.enums.EmploymentType;
import com.hrms.entity.enums.Role;
import com.hrms.exception.BadRequestException;
import com.hrms.exception.ResourceNotFoundException;
import com.hrms.repository.*;
import com.hrms.service.DtoMapper;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final DesignationRepository designationRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final DtoMapper mapper;

    public EmployeeController(EmployeeRepository employeeRepository,
                              DepartmentRepository departmentRepository,
                              DesignationRepository designationRepository,
                              UserRepository userRepository,
                              PasswordEncoder passwordEncoder,
                              DtoMapper mapper) {
        this.employeeRepository = employeeRepository;
        this.departmentRepository = departmentRepository;
        this.designationRepository = designationRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.mapper = mapper;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<List<EmployeeResponse>> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) EmployeeStatus status
    ) {
        String normalizedSearch = (search != null && !search.isBlank()) ? search.trim() : null;
        List<EmployeeResponse> employees = employeeRepository.searchEmployees(normalizedSearch, departmentId, status)
                .stream()
                .map(mapper::toEmployeeResponse)
                .toList();
        return ResponseEntity.ok(employees);
    }

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public ResponseEntity<EmployeeResponse> getById(@PathVariable Long id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
        return ResponseEntity.ok(mapper.toEmployeeResponse(employee));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    @Transactional
    public ResponseEntity<EmployeeResponse> create(@Valid @RequestBody EmployeeRequest request) {
        String email = request.email().trim().toLowerCase();
        if (employeeRepository.existsByEmailIgnoreCase(email)) {
            throw new BadRequestException("An employee with email " + email + " already exists");
        }

        String code = (request.employeeCode() != null && !request.employeeCode().isBlank())
                ? request.employeeCode().trim().toUpperCase()
                : generateCode();
        if (employeeRepository.existsByEmployeeCode(code)) {
            throw new BadRequestException("Employee code " + code + " already exists");
        }

        Employee employee = new Employee();
        applyRequest(employee, request, code, email);
        employee = employeeRepository.save(employee);

        User user = new User();
        user.setEmployee(employee);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(
                request.password() != null && !request.password().isBlank() ? request.password() : "Welcome@123"
        ));
        user.setRole(request.role() != null ? request.role() : Role.EMPLOYEE);
        user.setActive(employee.getStatus() != EmployeeStatus.TERMINATED);
        userRepository.save(user);

        return ResponseEntity.status(HttpStatus.CREATED).body(mapper.toEmployeeResponse(employee));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    @Transactional
    public ResponseEntity<EmployeeResponse> update(@PathVariable Long id, @Valid @RequestBody EmployeeRequest request) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));

        String email = request.email().trim().toLowerCase();
        if (!employee.getEmail().equalsIgnoreCase(email) && employeeRepository.existsByEmailIgnoreCase(email)) {
            throw new BadRequestException("Email already in use by another employee");
        }

        String code = (request.employeeCode() != null && !request.employeeCode().isBlank())
                ? request.employeeCode().trim().toUpperCase()
                : employee.getEmployeeCode();
        applyRequest(employee, request, code, email);
        final Employee saved = employeeRepository.save(employee);

        userRepository.findByEmployeeId(saved.getId()).ifPresent(user -> {
            user.setEmail(email);
            if (request.role() != null) {
                user.setRole(request.role());
            }
            user.setActive(saved.getStatus() != EmployeeStatus.TERMINATED);
            userRepository.save(user);
        });

        return ResponseEntity.ok(mapper.toEmployeeResponse(saved));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public ResponseEntity<Map<String, String>> delete(@PathVariable Long id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
        employeeRepository.delete(employee);
        return ResponseEntity.ok(Map.of("message", "Employee deleted successfully"));
    }

    private void applyRequest(Employee employee, EmployeeRequest request, String code, String email) {
        employee.setEmployeeCode(code);
        employee.setFirstName(request.firstName().trim());
        employee.setLastName(request.lastName().trim());
        employee.setEmail(email);
        employee.setPhone(request.phone());
        employee.setDateOfBirth(request.dateOfBirth());
        employee.setGender(request.gender());
        employee.setAddress(request.address());
        employee.setEmploymentType(request.employmentType() != null ? request.employmentType() : EmploymentType.FULL_TIME);
        employee.setHireDate(request.hireDate() != null ? request.hireDate() : LocalDate.now());
        employee.setBaseSalary(request.baseSalary() != null ? request.baseSalary() : BigDecimal.ZERO);
        employee.setStatus(request.status() != null ? request.status() : EmployeeStatus.ACTIVE);

        if (request.departmentId() != null) {
            Department dept = departmentRepository.findById(request.departmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
            employee.setDepartment(dept);
        } else {
            employee.setDepartment(null);
        }

        if (request.designationId() != null) {
            Designation desig = designationRepository.findById(request.designationId())
                    .orElseThrow(() -> new ResourceNotFoundException("Designation not found"));
            employee.setDesignation(desig);
        } else {
            employee.setDesignation(null);
        }

        if (request.managerId() != null && !request.managerId().equals(employee.getId())) {
            Employee mgr = employeeRepository.findById(request.managerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Manager not found"));
            employee.setManager(mgr);
        } else if (request.managerId() == null) {
            employee.setManager(null);
        }
    }

    private String generateCode() {
        long next = employeeRepository.count() + 101;
        String candidate = String.format("EMP-%04d", next);
        while (employeeRepository.existsByEmployeeCode(candidate)) {
            next++;
            candidate = String.format("EMP-%04d", next);
        }
        return candidate;
    }
}
