package com.hrms.controller;

import com.hrms.dto.CoreDtos.*;
import com.hrms.entity.Employee;
import com.hrms.entity.LeaveRequest;
import com.hrms.entity.LeaveType;
import com.hrms.entity.enums.LeaveStatus;
import com.hrms.exception.BadRequestException;
import com.hrms.exception.ResourceNotFoundException;
import com.hrms.repository.EmployeeRepository;
import com.hrms.repository.LeaveRequestRepository;
import com.hrms.repository.LeaveTypeRepository;
import com.hrms.security.CustomUserDetails;
import com.hrms.service.DtoMapper;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@RestController
@RequestMapping("/api/leaves")
public class LeaveController {

    private final LeaveRequestRepository leaveRequestRepository;
    private final LeaveTypeRepository leaveTypeRepository;
    private final EmployeeRepository employeeRepository;
    private final DtoMapper mapper;

    public LeaveController(LeaveRequestRepository leaveRequestRepository,
                           LeaveTypeRepository leaveTypeRepository,
                           EmployeeRepository employeeRepository,
                           DtoMapper mapper) {
        this.leaveRequestRepository = leaveRequestRepository;
        this.leaveTypeRepository = leaveTypeRepository;
        this.employeeRepository = employeeRepository;
        this.mapper = mapper;
    }

    @GetMapping("/types")
    @Transactional(readOnly = true)
    public ResponseEntity<List<LeaveTypeResponse>> types() {
        return ResponseEntity.ok(leaveTypeRepository.findAll().stream()
                .map(mapper::toLeaveTypeResponse)
                .toList());
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<List<LeaveRequestResponse>> list(
            @AuthenticationPrincipal CustomUserDetails user,
            @RequestParam(required = false) LeaveStatus status
    ) {
        List<LeaveRequest> requests;
        boolean canViewAll = user.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN")
                        || a.getAuthority().equals("ROLE_HR")
                        || a.getAuthority().equals("ROLE_MANAGER"));

        if (!canViewAll && user.getEmployeeId() != null) {
            requests = leaveRequestRepository.findByEmployeeIdOrderByCreatedAtDesc(user.getEmployeeId());
        } else if (status != null) {
            requests = leaveRequestRepository.findByStatusOrderByCreatedAtDesc(status);
        } else {
            requests = leaveRequestRepository.findAllByOrderByCreatedAtDesc();
        }
        return ResponseEntity.ok(requests.stream().map(mapper::toLeaveRequestResponse).toList());
    }

    @PostMapping
    @Transactional
    public ResponseEntity<LeaveRequestResponse> apply(
            @AuthenticationPrincipal CustomUserDetails user,
            @Valid @RequestBody LeaveRequestCreate request
    ) {
        Long empId = request.employeeId() != null ? request.employeeId() : user.getEmployeeId();
        if (empId == null) {
            throw new BadRequestException("No employee profile associated with this request");
        }
        if (request.endDate().isBefore(request.startDate())) {
            throw new BadRequestException("End date cannot be before start date");
        }

        Employee employee = employeeRepository.findById(empId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));
        LeaveType leaveType = leaveTypeRepository.findById(request.leaveTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("Leave type not found"));

        long days = ChronoUnit.DAYS.between(request.startDate(), request.endDate()) + 1;

        LeaveRequest lr = new LeaveRequest();
        lr.setEmployee(employee);
        lr.setLeaveType(leaveType);
        lr.setStartDate(request.startDate());
        lr.setEndDate(request.endDate());
        lr.setTotalDays(BigDecimal.valueOf(days));
        lr.setReason(request.reason());
        lr.setStatus(LeaveStatus.PENDING);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(mapper.toLeaveRequestResponse(leaveRequestRepository.save(lr)));
    }

    @PatchMapping("/{id}/review")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR', 'MANAGER')")
    @Transactional
    public ResponseEntity<LeaveRequestResponse> review(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails user,
            @Valid @RequestBody LeaveReviewRequest request
    ) {
        LeaveRequest lr = leaveRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found"));
        if (lr.getStatus() != LeaveStatus.PENDING) {
            throw new BadRequestException("Only pending leave requests can be reviewed");
        }
        if (request.status() != LeaveStatus.APPROVED && request.status() != LeaveStatus.REJECTED) {
            throw new BadRequestException("Status must be APPROVED or REJECTED");
        }

        lr.setStatus(request.status());
        lr.setReviewedAt(LocalDateTime.now());
        if (user.getEmployeeId() != null) {
            employeeRepository.findById(user.getEmployeeId()).ifPresent(lr::setApprovedBy);
        }

        return ResponseEntity.ok(mapper.toLeaveRequestResponse(leaveRequestRepository.save(lr)));
    }

    @PatchMapping("/{id}/cancel")
    @Transactional
    public ResponseEntity<LeaveRequestResponse> cancel(@PathVariable Long id) {
        LeaveRequest lr = leaveRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found"));
        if (lr.getStatus() != LeaveStatus.PENDING) {
            throw new BadRequestException("Only pending leave requests can be cancelled");
        }
        lr.setStatus(LeaveStatus.CANCELLED);
        return ResponseEntity.ok(mapper.toLeaveRequestResponse(leaveRequestRepository.save(lr)));
    }
}
