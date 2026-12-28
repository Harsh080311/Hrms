package com.hrms.controller;

import com.hrms.dto.CoreDtos.DepartmentRequest;
import com.hrms.dto.CoreDtos.DepartmentResponse;
import com.hrms.entity.Department;
import com.hrms.entity.Employee;
import com.hrms.exception.BadRequestException;
import com.hrms.exception.ResourceNotFoundException;
import com.hrms.repository.DepartmentRepository;
import com.hrms.repository.EmployeeRepository;
import com.hrms.service.DtoMapper;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/departments")
public class DepartmentController {

    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;
    private final DtoMapper mapper;

    public DepartmentController(DepartmentRepository departmentRepository,
                                EmployeeRepository employeeRepository,
                                DtoMapper mapper) {
        this.departmentRepository = departmentRepository;
        this.employeeRepository = employeeRepository;
        this.mapper = mapper;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<List<DepartmentResponse>> list() {
        return ResponseEntity.ok(departmentRepository.findAll().stream()
                .map(mapper::toDepartmentResponse)
                .toList());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    @Transactional
    public ResponseEntity<DepartmentResponse> create(@Valid @RequestBody DepartmentRequest request) {
        if (departmentRepository.existsByNameIgnoreCase(request.name().trim())) {
            throw new BadRequestException("Department '" + request.name() + "' already exists");
        }
        Department dept = new Department();
        dept.setName(request.name().trim());
        dept.setDescription(request.description());
        if (request.managerId() != null) {
            Employee manager = employeeRepository.findById(request.managerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Manager not found"));
            dept.setManager(manager);
        }
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(mapper.toDepartmentResponse(departmentRepository.save(dept)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    @Transactional
    public ResponseEntity<DepartmentResponse> update(@PathVariable Long id, @Valid @RequestBody DepartmentRequest request) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
        if (!dept.getName().equalsIgnoreCase(request.name().trim())
                && departmentRepository.existsByNameIgnoreCase(request.name().trim())) {
            throw new BadRequestException("Department name already exists");
        }
        dept.setName(request.name().trim());
        dept.setDescription(request.description());
        if (request.managerId() != null) {
            Employee manager = employeeRepository.findById(request.managerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Manager not found"));
            dept.setManager(manager);
        } else {
            dept.setManager(null);
        }
        return ResponseEntity.ok(mapper.toDepartmentResponse(departmentRepository.save(dept)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public ResponseEntity<Map<String, String>> delete(@PathVariable Long id) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
        departmentRepository.delete(dept);
        return ResponseEntity.ok(Map.of("message", "Department deleted successfully"));
    }
}
