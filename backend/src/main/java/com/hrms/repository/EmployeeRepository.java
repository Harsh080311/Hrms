package com.hrms.repository;

import com.hrms.entity.Employee;
import com.hrms.entity.enums.EmployeeStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    Optional<Employee> findByEmailIgnoreCase(String email);
    Optional<Employee> findByEmployeeCode(String employeeCode);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByEmployeeCode(String employeeCode);
    long countByStatus(EmployeeStatus status);
    long countByDepartmentId(Long departmentId);
    List<Employee> findByDepartmentId(Long departmentId);

    @Query("SELECT e FROM Employee e " +
           "LEFT JOIN FETCH e.department " +
           "LEFT JOIN FETCH e.designation " +
           "LEFT JOIN FETCH e.manager " +
           "WHERE (:search IS NULL OR LOWER(e.firstName) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(e.lastName) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(e.email) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(e.employeeCode) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "AND (:departmentId IS NULL OR e.department.id = :departmentId) " +
           "AND (:status IS NULL OR e.status = :status) " +
           "ORDER BY e.id DESC")
    List<Employee> searchEmployees(@Param("search") String search,
                                   @Param("departmentId") Long departmentId,
                                   @Param("status") EmployeeStatus status);
}
