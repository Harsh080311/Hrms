package com.hrms.controller;

import com.hrms.dto.CoreDtos.*;
import com.hrms.entity.enums.AttendanceStatus;
import com.hrms.entity.enums.EmployeeStatus;
import com.hrms.entity.enums.LeaveStatus;
import com.hrms.repository.*;
import com.hrms.service.DtoMapper;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final PayrollRepository payrollRepository;
    private final HolidayRepository holidayRepository;
    private final DtoMapper mapper;

    public DashboardController(EmployeeRepository employeeRepository,
                               DepartmentRepository departmentRepository,
                               AttendanceRepository attendanceRepository,
                               LeaveRequestRepository leaveRequestRepository,
                               PayrollRepository payrollRepository,
                               HolidayRepository holidayRepository,
                               DtoMapper mapper) {
        this.employeeRepository = employeeRepository;
        this.departmentRepository = departmentRepository;
        this.attendanceRepository = attendanceRepository;
        this.leaveRequestRepository = leaveRequestRepository;
        this.payrollRepository = payrollRepository;
        this.holidayRepository = holidayRepository;
        this.mapper = mapper;
    }

    @GetMapping("/summary")
    @Transactional(readOnly = true)
    public ResponseEntity<DashboardSummaryResponse> summary() {
        long totalEmployees = employeeRepository.count();
        long activeEmployees = employeeRepository.countByStatus(EmployeeStatus.ACTIVE);
        long departmentCount = departmentRepository.count();
        long presentToday = attendanceRepository.countByAttendanceDateAndStatusIn(
                LocalDate.now(),
                List.of(AttendanceStatus.PRESENT, AttendanceStatus.LATE, AttendanceStatus.REMOTE)
        );
        long pendingLeaves = leaveRequestRepository.countByStatus(LeaveStatus.PENDING);
        BigDecimal latestPayrollTotal = payrollRepository.sumLatestPayrollNetPay();

        List<DepartmentHeadcount> headcounts = departmentRepository.findAll().stream()
                .map(d -> new DepartmentHeadcount(d.getName(), employeeRepository.countByDepartmentId(d.getId())))
                .toList();

        List<LeaveRequestResponse> recentLeaves = leaveRequestRepository.findAllByOrderByCreatedAtDesc().stream()
                .limit(5)
                .map(mapper::toLeaveRequestResponse)
                .toList();

        List<HolidayResponse> upcomingHolidays = holidayRepository
                .findByHolidayDateGreaterThanEqualOrderByHolidayDateAsc(LocalDate.now()).stream()
                .limit(5)
                .map(mapper::toHolidayResponse)
                .toList();

        return ResponseEntity.ok(new DashboardSummaryResponse(
                totalEmployees,
                activeEmployees,
                departmentCount,
                presentToday,
                pendingLeaves,
                latestPayrollTotal != null ? latestPayrollTotal : BigDecimal.ZERO,
                headcounts,
                recentLeaves,
                upcomingHolidays
        ));
    }
}
