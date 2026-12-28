package com.hrms.repository;

import com.hrms.entity.Payroll;
import com.hrms.entity.enums.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface PayrollRepository extends JpaRepository<Payroll, Long> {
    List<Payroll> findAllByOrderByPayPeriodEndDescIdDesc();
    List<Payroll> findByEmployeeIdOrderByPayPeriodEndDesc(Long employeeId);
    Optional<Payroll> findByEmployeeIdAndPayPeriodStartAndPayPeriodEnd(Long employeeId, LocalDate start, LocalDate end);
    long countByPaymentStatus(PaymentStatus status);

    @Query("SELECT COALESCE(SUM(p.netPay), 0) FROM Payroll p WHERE p.payPeriodEnd = (SELECT MAX(p2.payPeriodEnd) FROM Payroll p2)")
    BigDecimal sumLatestPayrollNetPay();
}
