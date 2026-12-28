package com.hrms.controller;

import com.hrms.dto.CoreDtos.*;
import com.hrms.entity.Employee;
import com.hrms.entity.Payroll;
import com.hrms.entity.enums.EmployeeStatus;
import com.hrms.entity.enums.PaymentStatus;
import com.hrms.exception.BadRequestException;
import com.hrms.exception.ResourceNotFoundException;
import com.hrms.repository.EmployeeRepository;
import com.hrms.repository.PayrollRepository;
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
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/payroll")
public class PayrollController {

    private final PayrollRepository payrollRepository;
    private final EmployeeRepository employeeRepository;
    private final DtoMapper mapper;

    public PayrollController(PayrollRepository payrollRepository,
                             EmployeeRepository employeeRepository,
                             DtoMapper mapper) {
        this.payrollRepository = payrollRepository;
        this.employeeRepository = employeeRepository;
        this.mapper = mapper;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<List<PayrollResponse>> list(@AuthenticationPrincipal CustomUserDetails user) {
        boolean canViewAll = user.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_HR"));

        List<Payroll> records;
        if (!canViewAll && user.getEmployeeId() != null) {
            records = payrollRepository.findByEmployeeIdOrderByPayPeriodEndDesc(user.getEmployeeId());
        } else {
            records = payrollRepository.findAllByOrderByPayPeriodEndDescIdDesc();
        }
        return ResponseEntity.ok(records.stream().map(mapper::toPayrollResponse).toList());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    @Transactional
    public ResponseEntity<PayrollResponse> create(@Valid @RequestBody PayrollCreateRequest request) {
        if (request.payPeriodEnd().isBefore(request.payPeriodStart())) {
            throw new BadRequestException("Pay period end cannot be before start");
        }
        Employee employee = employeeRepository.findById(request.employeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));

        if (payrollRepository.findByEmployeeIdAndPayPeriodStartAndPayPeriodEnd(
                employee.getId(), request.payPeriodStart(), request.payPeriodEnd()).isPresent()) {
            throw new BadRequestException("Payroll record already exists for this employee and period");
        }

        BigDecimal gross = request.grossPay();
        BigDecimal deductions = request.totalDeductions() != null ? request.totalDeductions() : BigDecimal.ZERO;
        BigDecimal bonus = request.bonus() != null ? request.bonus() : BigDecimal.ZERO;
        BigDecimal net = gross.add(bonus).subtract(deductions).max(BigDecimal.ZERO);

        Payroll p = new Payroll();
        p.setEmployee(employee);
        p.setPayPeriodStart(request.payPeriodStart());
        p.setPayPeriodEnd(request.payPeriodEnd());
        p.setGrossPay(gross);
        p.setTotalDeductions(deductions);
        p.setBonus(bonus);
        p.setNetPay(net);
        p.setCurrency(request.currency() != null && !request.currency().isBlank() ? request.currency() : "INR");
        p.setPaymentDate(request.paymentDate());
        p.setPaymentStatus(request.paymentStatus() != null ? request.paymentStatus() : PaymentStatus.PENDING);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(mapper.toPayrollResponse(payrollRepository.save(p)));
    }

    @PostMapping("/generate")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    @Transactional
    public ResponseEntity<List<PayrollResponse>> generateBulk(@Valid @RequestBody PayrollGenerateRequest request) {
        if (request.payPeriodEnd().isBefore(request.payPeriodStart())) {
            throw new BadRequestException("Pay period end cannot be before start");
        }
        String currency = (request.currency() != null && !request.currency().isBlank()) ? request.currency() : "INR";
        BigDecimal bonus = request.bonus() != null ? request.bonus() : BigDecimal.ZERO;

        List<Employee> employees = employeeRepository.findAll().stream()
                .filter(e -> e.getStatus() != EmployeeStatus.TERMINATED)
                .toList();

        List<PayrollResponse> created = new ArrayList<>();
        for (Employee e : employees) {
            if (payrollRepository.findByEmployeeIdAndPayPeriodStartAndPayPeriodEnd(
                    e.getId(), request.payPeriodStart(), request.payPeriodEnd()).isPresent()) {
                continue;
            }
            BigDecimal gross = e.getBaseSalary() != null && e.getBaseSalary().compareTo(BigDecimal.ZERO) > 0
                    ? e.getBaseSalary()
                    : BigDecimal.valueOf(50000);
            BigDecimal tax = gross.multiply(BigDecimal.valueOf(0.15)).setScale(2, RoundingMode.HALF_UP);
            BigDecimal net = gross.add(bonus).subtract(tax).max(BigDecimal.ZERO);

            Payroll p = new Payroll();
            p.setEmployee(e);
            p.setPayPeriodStart(request.payPeriodStart());
            p.setPayPeriodEnd(request.payPeriodEnd());
            p.setGrossPay(gross);
            p.setTotalDeductions(tax);
            p.setBonus(bonus);
            p.setNetPay(net);
            p.setCurrency(currency);
            p.setPaymentStatus(PaymentStatus.PROCESSED);
            created.add(mapper.toPayrollResponse(payrollRepository.save(p)));
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    @Transactional
    public ResponseEntity<PayrollResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody PayrollStatusRequest request
    ) {
        Payroll p = payrollRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payroll record not found"));
        p.setPaymentStatus(request.paymentStatus());
        if (request.paymentDate() != null) {
            p.setPaymentDate(request.paymentDate());
        } else if (request.paymentStatus() == PaymentStatus.PAID && p.getPaymentDate() == null) {
            p.setPaymentDate(LocalDate.now());
        }
        return ResponseEntity.ok(mapper.toPayrollResponse(payrollRepository.save(p)));
    }
}
