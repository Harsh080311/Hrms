package com.hrms.config;

import com.hrms.entity.*;
import com.hrms.entity.enums.*;
import com.hrms.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final DepartmentRepository departmentRepository;
    private final DesignationRepository designationRepository;
    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final LeaveTypeRepository leaveTypeRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final AttendanceRepository attendanceRepository;
    private final HolidayRepository holidayRepository;
    private final PayrollRepository payrollRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(DepartmentRepository departmentRepository,
                           DesignationRepository designationRepository,
                           EmployeeRepository employeeRepository,
                           UserRepository userRepository,
                           LeaveTypeRepository leaveTypeRepository,
                           LeaveRequestRepository leaveRequestRepository,
                           AttendanceRepository attendanceRepository,
                           HolidayRepository holidayRepository,
                           PayrollRepository payrollRepository,
                           PasswordEncoder passwordEncoder) {
        this.departmentRepository = departmentRepository;
        this.designationRepository = designationRepository;
        this.employeeRepository = employeeRepository;
        this.userRepository = userRepository;
        this.leaveTypeRepository = leaveTypeRepository;
        this.leaveRequestRepository = leaveRequestRepository;
        this.attendanceRepository = attendanceRepository;
        this.holidayRepository = holidayRepository;
        this.payrollRepository = payrollRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }
        log.info("Seeding initial HRMS demo data...");

        // Departments
        Department eng = saveDept("Engineering", "Software architecture, backend, frontend, and DevOps");
        Department hr = saveDept("Human Resources", "Talent acquisition, onboarding, and employee relations");
        Department finance = saveDept("Finance", "Accounting, payroll, budgeting, and compliance");
        Department design = saveDept("Product Design", "UI/UX design, user research, and design systems");
        Department sales = saveDept("Sales & Marketing", "Growth, enterprise sales, and brand marketing");

        // Designations
        Designation cto = saveDesig("VP of Engineering", "L8", "Leads engineering organization");
        Designation hrMgr = saveDesig("HR Manager", "L6", "Manages HR operations and policy");
        Designation srDev = saveDesig("Senior Software Engineer", "L5", "Leads technical delivery");
        Designation dev = saveDesig("Software Engineer", "L4", "Full-stack product engineering");
        Designation designer = saveDesig("Product Designer", "L4", "Designs core user experiences");
        Designation finLead = saveDesig("Finance Lead", "L6", "Oversees payroll and reporting");
        Designation salesExec = saveDesig("Account Executive", "L4", "Drives enterprise customer acquisition");

        // Employees & Users
        Employee eAdmin = saveEmp("EMP-0001", "Aarav", "Sharma", "admin@hrms.com", "+91 98765 43210", eng, cto, null,
                BigDecimal.valueOf(185000), LocalDate.of(2022, 1, 15));
        Employee eHr = saveEmp("EMP-0002", "Priya", "Nair", "hr@hrms.com", "+91 98765 43211", hr, hrMgr, eAdmin,
                BigDecimal.valueOf(110000), LocalDate.of(2022, 6, 1));
        Employee eMgr = saveEmp("EMP-0003", "Rohan", "Verma", "manager@hrms.com", "+91 98765 43212", eng, srDev, eAdmin,
                BigDecimal.valueOf(140000), LocalDate.of(2023, 2, 10));
        Employee eEmp = saveEmp("EMP-0004", "Maya", "Patel", "employee@hrms.com", "+91 98765 43213", design, designer, eMgr,
                BigDecimal.valueOf(85000), LocalDate.of(2024, 3, 4));
        Employee eDev2 = saveEmp("EMP-0005", "Arjun", "Reddy", "arjun.reddy@hrms.com", "+91 98765 43214", eng, dev, eMgr,
                BigDecimal.valueOf(95000), LocalDate.of(2024, 5, 20));
        Employee eFin = saveEmp("EMP-0006", "Sneha", "Kulkarni", "sneha.k@hrms.com", "+91 98765 43215", finance, finLead, eAdmin,
                BigDecimal.valueOf(125000), LocalDate.of(2023, 8, 12));
        Employee eSales = saveEmp("EMP-0007", "Vikram", "Singh", "vikram.s@hrms.com", "+91 98765 43216", sales, salesExec, eAdmin,
                BigDecimal.valueOf(75000), LocalDate.of(2025, 1, 8));

        eng.setManager(eAdmin);
        hr.setManager(eHr);
        finance.setManager(eFin);
        departmentRepository.saveAll(List.of(eng, hr, finance));

        saveUser(eAdmin, "Admin@123", Role.ADMIN);
        saveUser(eHr, "Hr@12345", Role.HR);
        saveUser(eMgr, "Mgr@12345", Role.MANAGER);
        saveUser(eEmp, "Emp@12345", Role.EMPLOYEE);
        saveUser(eDev2, "Emp@12345", Role.EMPLOYEE);
        saveUser(eFin, "Emp@12345", Role.EMPLOYEE);
        saveUser(eSales, "Emp@12345", Role.EMPLOYEE);

        // Leave Types
        LeaveType annual = saveLeaveType("Annual Leave", 18, true, true);
        LeaveType sick = saveLeaveType("Sick Leave", 10, true, false);
        LeaveType casual = saveLeaveType("Casual Leave", 7, true, false);
        saveLeaveType("Unpaid Leave", 30, false, false);

        // Leave Requests
        saveLeaveReq(eEmp, annual, LocalDate.now().plusDays(5), LocalDate.now().plusDays(7), "Family vacation", LeaveStatus.PENDING, null);
        saveLeaveReq(eDev2, sick, LocalDate.now().plusDays(1), LocalDate.now().plusDays(2), "Dental procedure recovery", LeaveStatus.PENDING, null);
        saveLeaveReq(eSales, casual, LocalDate.now().minusDays(4), LocalDate.now().minusDays(3), "Personal errand", LeaveStatus.APPROVED, eHr);

        // Today's Attendance
        LocalDate today = LocalDate.now();
        saveAttendance(eAdmin, today, 9, 0, AttendanceStatus.PRESENT, "In office");
        saveAttendance(eHr, today, 9, 12, AttendanceStatus.PRESENT, "In office");
        saveAttendance(eMgr, today, 9, 30, AttendanceStatus.REMOTE, "Working from home");
        saveAttendance(eDev2, today, 10, 15, AttendanceStatus.LATE, "Traffic delay");
        saveAttendance(eFin, today, 8, 55, AttendanceStatus.PRESENT, "Payroll review day");

        // Holidays (India)
        saveHoliday("Republic Day", LocalDate.of(today.getYear() + 1, 1, 26), false, "National Holiday");
        saveHoliday("Holi", LocalDate.of(today.getYear() + 1, 3, 25), true, "Optional Festival Holiday");
        saveHoliday("Independence Day", LocalDate.of(today.getYear() + 1, 8, 15), false, "National Holiday");
        saveHoliday("Gandhi Jayanti", LocalDate.of(today.getYear() + 1, 10, 2), false, "National Holiday");
        saveHoliday("Diwali", LocalDate.of(today.getYear() + 1, 10, 29), false, "Festival of Lights");

        // Recent Payroll (Previous month)
        LocalDate prevStart = today.minusMonths(1).withDayOfMonth(1);
        LocalDate prevEnd = prevStart.withDayOfMonth(prevStart.lengthOfMonth());
        for (Employee e : List.of(eAdmin, eHr, eMgr, eEmp, eDev2, eFin, eSales)) {
            BigDecimal gross = e.getBaseSalary();
            BigDecimal tax = gross.multiply(BigDecimal.valueOf(0.15));
            Payroll p = new Payroll();
            p.setEmployee(e);
            p.setPayPeriodStart(prevStart);
            p.setPayPeriodEnd(prevEnd);
            p.setGrossPay(gross);
            p.setTotalDeductions(tax);
            p.setBonus(BigDecimal.valueOf(5000));
            p.setNetPay(gross.add(BigDecimal.valueOf(5000)).subtract(tax));
            p.setCurrency("INR");
            p.setPaymentDate(prevEnd.plusDays(1));
            p.setPaymentStatus(PaymentStatus.PAID);
            payrollRepository.save(p);
        }

        log.info("HRMS demo data seeded successfully.");
    }

    private Department saveDept(String name, String desc) {
        Department d = new Department();
        d.setName(name);
        d.setDescription(desc);
        return departmentRepository.save(d);
    }

    private Designation saveDesig(String title, String grade, String desc) {
        Designation d = new Designation();
        d.setTitle(title);
        d.setGradeLevel(grade);
        d.setDescription(desc);
        return designationRepository.save(d);
    }

    private Employee saveEmp(String code, String first, String last, String email, String phone,
                             Department dept, Designation desig, Employee mgr, BigDecimal salary, LocalDate hire) {
        Employee e = new Employee();
        e.setEmployeeCode(code);
        e.setFirstName(first);
        e.setLastName(last);
        e.setEmail(email);
        e.setPhone(phone);
        e.setDepartment(dept);
        e.setDesignation(desig);
        e.setManager(mgr);
        e.setEmploymentType(EmploymentType.FULL_TIME);
        e.setBaseSalary(salary);
        e.setHireDate(hire);
        e.setStatus(EmployeeStatus.ACTIVE);
        return employeeRepository.save(e);
    }

    private void saveUser(Employee e, String rawPassword, Role role) {
        User u = new User();
        u.setEmployee(e);
        u.setEmail(e.getEmail());
        u.setPasswordHash(passwordEncoder.encode(rawPassword));
        u.setRole(role);
        u.setActive(true);
        userRepository.save(u);
    }

    private LeaveType saveLeaveType(String name, int days, boolean paid, boolean carry) {
        LeaveType lt = new LeaveType();
        lt.setName(name);
        lt.setDaysPerYear(BigDecimal.valueOf(days));
        lt.setPaid(paid);
        lt.setCarryForward(carry);
        return leaveTypeRepository.save(lt);
    }

    private void saveLeaveReq(Employee e, LeaveType lt, LocalDate start, LocalDate end,
                              String reason, LeaveStatus status, Employee reviewer) {
        LeaveRequest lr = new LeaveRequest();
        lr.setEmployee(e);
        lr.setLeaveType(lt);
        lr.setStartDate(start);
        lr.setEndDate(end);
        lr.setTotalDays(BigDecimal.valueOf(end.toEpochDay() - start.toEpochDay() + 1));
        lr.setReason(reason);
        lr.setStatus(status);
        if (reviewer != null) {
            lr.setApprovedBy(reviewer);
            lr.setReviewedAt(LocalDateTime.now().minusDays(2));
        }
        leaveRequestRepository.save(lr);
    }

    private void saveAttendance(Employee e, LocalDate date, int hour, int minute, AttendanceStatus status, String notes) {
        Attendance a = new Attendance();
        a.setEmployee(e);
        a.setAttendanceDate(date);
        a.setClockIn(date.atTime(hour, minute));
        a.setStatus(status);
        a.setNotes(notes);
        attendanceRepository.save(a);
    }

    private void saveHoliday(String name, LocalDate date, boolean optional, String desc) {
        Holiday h = new Holiday();
        h.setName(name);
        h.setHolidayDate(date);
        h.setOptional(optional);
        h.setDescription(desc);
        holidayRepository.save(h);
    }
}
