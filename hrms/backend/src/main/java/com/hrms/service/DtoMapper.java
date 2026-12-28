package com.hrms.service;

import com.hrms.dto.CoreDtos.*;
import com.hrms.dto.EmployeeDtos.EmployeeResponse;
import com.hrms.entity.*;
import com.hrms.entity.enums.Role;
import com.hrms.repository.EmployeeRepository;
import com.hrms.repository.UserRepository;
import org.springframework.stereotype.Component;

@Component
public class DtoMapper {

    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;

    public DtoMapper(UserRepository userRepository, EmployeeRepository employeeRepository) {
        this.userRepository = userRepository;
        this.employeeRepository = employeeRepository;
    }

    public EmployeeResponse toEmployeeResponse(Employee e) {
        Role role = userRepository.findByEmployeeId(e.getId())
                .map(User::getRole)
                .orElse(Role.EMPLOYEE);
        return new EmployeeResponse(
                e.getId(),
                e.getEmployeeCode(),
                e.getFirstName(),
                e.getLastName(),
                e.getFullName(),
                e.getEmail(),
                e.getPhone(),
                e.getDateOfBirth(),
                e.getGender(),
                e.getAddress(),
                e.getDepartment() != null ? e.getDepartment().getId() : null,
                e.getDepartment() != null ? e.getDepartment().getName() : null,
                e.getDesignation() != null ? e.getDesignation().getId() : null,
                e.getDesignation() != null ? e.getDesignation().getTitle() : null,
                e.getManager() != null ? e.getManager().getId() : null,
                e.getManager() != null ? e.getManager().getFullName() : null,
                e.getEmploymentType(),
                e.getHireDate(),
                e.getBaseSalary(),
                e.getStatus(),
                role
        );
    }

    public DepartmentResponse toDepartmentResponse(Department d) {
        long count = employeeRepository.countByDepartmentId(d.getId());
        return new DepartmentResponse(
                d.getId(),
                d.getName(),
                d.getDescription(),
                d.getManager() != null ? d.getManager().getId() : null,
                d.getManager() != null ? d.getManager().getFullName() : null,
                count
        );
    }

    public DesignationResponse toDesignationResponse(Designation d) {
        return new DesignationResponse(d.getId(), d.getTitle(), d.getGradeLevel(), d.getDescription());
    }

    public AttendanceResponse toAttendanceResponse(Attendance a) {
        Employee e = a.getEmployee();
        return new AttendanceResponse(
                a.getId(),
                e.getId(),
                e.getFullName(),
                e.getEmployeeCode(),
                e.getDepartment() != null ? e.getDepartment().getName() : null,
                a.getAttendanceDate(),
                a.getClockIn(),
                a.getClockOut(),
                a.getWorkHours(),
                a.getStatus(),
                a.getNotes()
        );
    }

    public HolidayResponse toHolidayResponse(Holiday h) {
        return new HolidayResponse(h.getId(), h.getName(), h.getHolidayDate(), h.isOptional(), h.getDescription());
    }

    public LeaveTypeResponse toLeaveTypeResponse(LeaveType lt) {
        return new LeaveTypeResponse(lt.getId(), lt.getName(), lt.getDaysPerYear(), lt.isPaid(), lt.isCarryForward());
    }

    public LeaveRequestResponse toLeaveRequestResponse(LeaveRequest lr) {
        Employee e = lr.getEmployee();
        return new LeaveRequestResponse(
                lr.getId(),
                e.getId(),
                e.getFullName(),
                e.getEmployeeCode(),
                e.getDepartment() != null ? e.getDepartment().getName() : null,
                lr.getLeaveType().getId(),
                lr.getLeaveType().getName(),
                lr.getStartDate(),
                lr.getEndDate(),
                lr.getTotalDays(),
                lr.getReason(),
                lr.getStatus(),
                lr.getApprovedBy() != null ? lr.getApprovedBy().getId() : null,
                lr.getApprovedBy() != null ? lr.getApprovedBy().getFullName() : null,
                lr.getReviewedAt(),
                lr.getCreatedAt()
        );
    }

    public PayrollResponse toPayrollResponse(Payroll p) {
        Employee e = p.getEmployee();
        return new PayrollResponse(
                p.getId(),
                e.getId(),
                e.getFullName(),
                e.getEmployeeCode(),
                e.getDepartment() != null ? e.getDepartment().getName() : null,
                p.getPayPeriodStart(),
                p.getPayPeriodEnd(),
                p.getGrossPay(),
                p.getTotalDeductions(),
                p.getBonus(),
                p.getNetPay(),
                p.getCurrency(),
                p.getPaymentDate(),
                p.getPaymentStatus(),
                p.getCreatedAt()
        );
    }
}
