package com.hrms.controller;

import com.hrms.dto.CoreDtos.DesignationRequest;
import com.hrms.dto.CoreDtos.DesignationResponse;
import com.hrms.entity.Designation;
import com.hrms.exception.BadRequestException;
import com.hrms.exception.ResourceNotFoundException;
import com.hrms.repository.DesignationRepository;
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
@RequestMapping("/api/designations")
public class DesignationController {

    private final DesignationRepository designationRepository;
    private final DtoMapper mapper;

    public DesignationController(DesignationRepository designationRepository, DtoMapper mapper) {
        this.designationRepository = designationRepository;
        this.mapper = mapper;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<List<DesignationResponse>> list() {
        return ResponseEntity.ok(designationRepository.findAll().stream()
                .map(mapper::toDesignationResponse)
                .toList());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    @Transactional
    public ResponseEntity<DesignationResponse> create(@Valid @RequestBody DesignationRequest request) {
        if (designationRepository.existsByTitleIgnoreCase(request.title().trim())) {
            throw new BadRequestException("Designation already exists");
        }
        Designation d = new Designation();
        d.setTitle(request.title().trim());
        d.setGradeLevel(request.gradeLevel());
        d.setDescription(request.description());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(mapper.toDesignationResponse(designationRepository.save(d)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public ResponseEntity<Map<String, String>> delete(@PathVariable Long id) {
        Designation d = designationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Designation not found"));
        designationRepository.delete(d);
        return ResponseEntity.ok(Map.of("message", "Designation deleted successfully"));
    }
}
