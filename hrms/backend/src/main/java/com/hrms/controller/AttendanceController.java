package com.hrms.controller;

import com.hrms.dto.CoreDtos.AttendanceResponse;
import com.hrms.dto.CoreDtos.ClockRequest;
import com.hrms.entity.Attendance;
import com.hrms.entity.Employee;
import com.hrms.entity.enums.AttendanceStatus;
import com.hrms.exception.BadRequestException;
import com.hrms.exception.ResourceNotFoundException;
import com.hrms.repository.AttendanceRepository;
import com.hrms.repository.EmployeeRepository;
import com.hrms.security.CustomUserDetails;
import com.hrms.service.DtoMapper;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;
    private final DtoMapper mapper;

    public AttendanceController(AttendanceRepository attendanceRepository,
                                EmployeeRepository employeeRepository,
                                DtoMapper mapper) {
        this.attendanceRepository = attendanceRepository;
        this.employeeRepository = employeeRepository;
        this.mapper = mapper;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<List<AttendanceResponse>> list(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) Long employeeId
    ) {
        List<Attendance> records;
        if (employeeId != null) {
            records = attendanceRepository.findByEmployeeIdOrderByAttendanceDateDesc(employeeId);
        } else if (date != null) {
            records = attendanceRepository.findByAttendanceDateOrderByEmployeeIdAsc(date);
        } else {
            LocalDate today = LocalDate.now();
            records = attendanceRepository.findByAttendanceDateBetweenOrderByAttendanceDateDescEmployeeIdAsc(
                    today.minusDays(14), today
            );
        }
        return ResponseEntity.ok(records.stream().map(mapper::toAttendanceResponse).toList());
    }

    @GetMapping("/today")
    @Transactional(readOnly = true)
    public ResponseEntity<AttendanceResponse> myToday(@AuthenticationPrincipal CustomUserDetails user) {
        if (user.getEmployeeId() == null) {
            return ResponseEntity.noContent().build();
        }
        return attendanceRepository.findByEmployeeIdAndAttendanceDate(user.getEmployeeId(), LocalDate.now())
                .map(a -> ResponseEntity.ok(mapper.toAttendanceResponse(a)))
                .orElse(ResponseEntity.noContent().build());
    }

    @PostMapping("/clock-in")
    @Transactional
    public ResponseEntity<AttendanceResponse> clockIn(
            @AuthenticationPrincipal CustomUserDetails user,
            @RequestBody(required = false) ClockRequest request
    ) {
        Long empId = resolveEmployeeId(user, request);
        Employee employee = employeeRepository.findById(empId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));

        LocalDate today = LocalDate.now();
        Attendance attendance = attendanceRepository.findByEmployeeIdAndAttendanceDate(empId, today)
                .orElseGet(() -> {
                    Attendance a = new Attendance();
                    a.setEmployee(employee);
                    a.setAttendanceDate(today);
                    return a;
                });

        if (attendance.getClockIn() != null) {
            throw new BadRequestException("Already clocked in for today");
        }

        LocalDateTime now = LocalDateTime.now();
        attendance.setClockIn(now);
        if (request != null && request.status() != null) {
            attendance.setStatus(request.status());
        } else {
            attendance.setStatus(now.getHour() >= 10 ? AttendanceStatus.LATE : AttendanceStatus.PRESENT);
        }
        if (request != null && request.notes() != null) {
            attendance.setNotes(request.notes());
        }

        return ResponseEntity.ok(mapper.toAttendanceResponse(attendanceRepository.save(attendance)));
    }

    @PostMapping("/clock-out")
    @Transactional
    public ResponseEntity<AttendanceResponse> clockOut(
            @AuthenticationPrincipal CustomUserDetails user,
            @RequestBody(required = false) ClockRequest request
    ) {
        Long empId = resolveEmployeeId(user, request);
        LocalDate today = LocalDate.now();
        Attendance attendance = attendanceRepository.findByEmployeeIdAndAttendanceDate(empId, today)
                .orElseThrow(() -> new BadRequestException("No clock-in record found for today"));

        if (attendance.getClockIn() == null) {
            throw new BadRequestException("Cannot clock out before clocking in");
        }
        if (attendance.getClockOut() != null) {
            throw new BadRequestException("Already clocked out for today");
        }

        LocalDateTime now = LocalDateTime.now();
        attendance.setClockOut(now);
        long minutes = Duration.between(attendance.getClockIn(), now).toMinutes();
        BigDecimal hours = BigDecimal.valueOf(minutes)
                .divide(BigDecimal.valueOf(60), 2, RoundingMode.HALF_UP);
        attendance.setWorkHours(hours.max(BigDecimal.ZERO));
        if (request != null && request.notes() != null && !request.notes().isBlank()) {
            attendance.setNotes(request.notes());
        }

        return ResponseEntity.ok(mapper.toAttendanceResponse(attendanceRepository.save(attendance)));
    }

    private Long resolveEmployeeId(CustomUserDetails user, ClockRequest request) {
        if (request != null && request.employeeId() != null) {
            return request.employeeId();
        }
        if (user.getEmployeeId() == null) {
            throw new BadRequestException("No employee profile linked to this account");
        }
        return user.getEmployeeId();
    }
}
