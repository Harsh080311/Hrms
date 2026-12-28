package com.hrms.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "leave_types")
public class LeaveType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 80)
    private String name;

    @Column(name = "days_per_year", nullable = false, precision = 5, scale = 2)
    private BigDecimal daysPerYear = BigDecimal.ZERO;

    @Column(name = "is_paid", nullable = false)
    private boolean paid = true;

    @Column(name = "carry_forward", nullable = false)
    private boolean carryForward = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public BigDecimal getDaysPerYear() { return daysPerYear; }
    public void setDaysPerYear(BigDecimal daysPerYear) { this.daysPerYear = daysPerYear; }
    public boolean isPaid() { return paid; }
    public void setPaid(boolean paid) { this.paid = paid; }
    public boolean isCarryForward() { return carryForward; }
    public void setCarryForward(boolean carryForward) { this.carryForward = carryForward; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
