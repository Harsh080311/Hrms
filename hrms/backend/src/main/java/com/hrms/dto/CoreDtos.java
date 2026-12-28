package com.hrms.dto;

import com.hrms.entity.enums.AttendanceStatus;
import com.hrms.entity.enums.LeaveStatus;
import com.hrms.entity.enums.PaymentStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class CoreDtos {

    // Departments
    public record DepartmentRequest(
            @NotBlank String name,
            String description,
            Long managerId
    ) {}

    public record DepartmentResponse(
            Long id,
            String name,
            String description,
            Long managerId,
            String managerName,
            long employeeCount
    ) {}

    // Designations
    public record DesignationRequest(
            @NotBlank String title,
            String gradeLevel,
            String description
    ) {}

    public record DesignationResponse(
            Long id,
            String title,
            String gradeLevel,
            String description
    ) {}

    // Attendance
    public record ClockRequest(
            Long employeeId,
            String notes,
            AttendanceStatus status
    ) {}

    public record AttendanceResponse(
            Long id,
            Long employeeId,
            String employeeName,
            String employeeCode,
            String departmentName,
            LocalDate attendanceDate,
            LocalDateTime clockIn,
            LocalDateTime clockOut,
            BigDecimal workHours,
            AttendanceStatus status,
            String notes
    ) {}

    // Holidays
    public record HolidayRequest(
            @NotBlank String name,
            @NotNull LocalDate holidayDate,
            boolean optional,
            String description
    ) {}

    public record HolidayResponse(
            Long id,
            String name,
            LocalDate holidayDate,
            boolean optional,
            String description
    ) {}

    // Leaves
    public record LeaveTypeResponse(
            Long id,
            String name,
            BigDecimal daysPerYear,
            boolean paid,
            boolean carryForward
    ) {}

    public record LeaveRequestCreate(
            Long employeeId,
            @NotNull Long leaveTypeId,
            @NotNull LocalDate startDate,
            @NotNull LocalDate endDate,
            String reason
    ) {}

    public record LeaveReviewRequest(
            @NotNull LeaveStatus status
    ) {}

    public record LeaveRequestResponse(
            Long id,
            Long employeeId,
            String employeeName,
            String employeeCode,
            String departmentName,
            Long leaveTypeId,
            String leaveTypeName,
            LocalDate startDate,
            LocalDate endDate,
            BigDecimal totalDays,
            String reason,
            LeaveStatus status,
            Long approvedById,
            String approvedByName,
            LocalDateTime reviewedAt,
            LocalDateTime createdAt
    ) {}

    // Payroll
    public record PayrollGenerateRequest(
            @NotNull LocalDate payPeriodStart,
            @NotNull LocalDate payPeriodEnd,
            BigDecimal bonus,
            String currency
    ) {}

    public record PayrollCreateRequest(
            @NotNull Long employeeId,
            @NotNull LocalDate payPeriodStart,
            @NotNull LocalDate payPeriodEnd,
            @NotNull BigDecimal grossPay,
            BigDecimal totalDeductions,
            BigDecimal bonus,
            String currency,
            LocalDate paymentDate,
            PaymentStatus paymentStatus
    ) {}

    public record PayrollStatusRequest(
            @NotNull PaymentStatus paymentStatus,
            LocalDate paymentDate
    ) {}

    public record PayrollResponse(
            Long id,
            Long employeeId,
            String employeeName,
            String employeeCode,
            String departmentName,
            LocalDate payPeriodStart,
            LocalDate payPeriodEnd,
            BigDecimal grossPay,
            BigDecimal totalDeductions,
            BigDecimal bonus,
            BigDecimal netPay,
            String currency,
            LocalDate paymentDate,
            PaymentStatus paymentStatus,
            LocalDateTime createdAt
    ) {}

    // Dashboard
    public record DepartmentHeadcount(
            String departmentName,
            long count
    ) {}

    public record DashboardSummaryResponse(
            long totalEmployees,
            long activeEmployees,
            long departmentCount,
            long presentToday,
            long pendingLeaves,
            BigDecimal latestPayrollTotal,
            List<DepartmentHeadcount> departmentHeadcount,
            List<LeaveRequestResponse> recentLeaves,
            List<HolidayResponse> upcomingHolidays
    ) {}
}
