package main.java.com.ruchi.lifeos.job;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
public class JobApplication {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String company; // Don't put real name if you want private, use Company A
    private String portal; // Naukri, LinkedIn, Wellfound
    private String location; // Remote, Hyderabad, Outside India
    private String status; // APPLIED, INTERVIEW, REJECTED, OFFER
    private String salaryExpected;
    private LocalDate appliedDate;
    private String notes; // What recruiter said

    // getters + setters - generate in IDE
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }
    public String getPortal() { return portal; }
    public void setPortal(String portal) { this.portal = portal; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getSalaryExpected() { return salaryExpected; }
    public void setSalaryExpected(String salaryExpected) { this.salaryExpected = salaryExpected; }
    public LocalDate getAppliedDate() { return appliedDate; }
    public void setAppliedDate(LocalDate appliedDate) { this.appliedDate = appliedDate; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}