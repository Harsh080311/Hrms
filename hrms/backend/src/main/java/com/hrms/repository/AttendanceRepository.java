package com.hrms.repository;

import com.hrms.entity.Attendance;
import com.hrms.entity.enums.AttendanceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    Optional<Attendance> findByEmployeeIdAndAttendanceDate(Long employeeId, LocalDate attendanceDate);
    List<Attendance> findByAttendanceDateOrderByEmployeeIdAsc(LocalDate attendanceDate);
    List<Attendance> findByEmployeeIdOrderByAttendanceDateDesc(Long employeeId);
    List<Attendance> findByAttendanceDateBetweenOrderByAttendanceDateDescEmployeeIdAsc(LocalDate start, LocalDate end);
    long countByAttendanceDateAndStatus(LocalDate date, AttendanceStatus status);
    long countByAttendanceDateAndStatusIn(LocalDate date, List<AttendanceStatus> statuses);
}
