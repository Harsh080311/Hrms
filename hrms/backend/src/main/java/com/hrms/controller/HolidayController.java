package com.hrms.controller;

import com.hrms.dto.CoreDtos.HolidayRequest;
import com.hrms.dto.CoreDtos.HolidayResponse;
import com.hrms.entity.Holiday;
import com.hrms.exception.BadRequestException;
import com.hrms.exception.ResourceNotFoundException;
import com.hrms.repository.HolidayRepository;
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
@RequestMapping("/api/holidays")
public class HolidayController {

    private final HolidayRepository holidayRepository;
    private final DtoMapper mapper;

    public HolidayController(HolidayRepository holidayRepository, DtoMapper mapper) {
        this.holidayRepository = holidayRepository;
        this.mapper = mapper;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<List<HolidayResponse>> list() {
        return ResponseEntity.ok(holidayRepository.findAllByOrderByHolidayDateAsc().stream()
                .map(mapper::toHolidayResponse)
                .toList());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    @Transactional
    public ResponseEntity<HolidayResponse> create(@Valid @RequestBody HolidayRequest request) {
        if (holidayRepository.existsByHolidayDate(request.holidayDate())) {
            throw new BadRequestException("A holiday already exists on " + request.holidayDate());
        }
        Holiday h = new Holiday();
        h.setName(request.name().trim());
        h.setHolidayDate(request.holidayDate());
        h.setOptional(request.optional());
        h.setDescription(request.description());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(mapper.toHolidayResponse(holidayRepository.save(h)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    @Transactional
    public ResponseEntity<Map<String, String>> delete(@PathVariable Long id) {
        Holiday h = holidayRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Holiday not found"));
        holidayRepository.delete(h);
        return ResponseEntity.ok(Map.of("message", "Holiday deleted successfully"));
    }
}
