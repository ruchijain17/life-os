package com.ruchi.lifeos.job;

import io.swagger.v3.oas.annotations.media.Schema;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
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
    private LocalDate followUpDate;
    @Column(length = 2048)
    @Size(max = 2048)
    @Pattern(
            regexp = "(?i)^https?://[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?(?::[0-9]{1,5})?(?:[/?#][^\\s]*)?$",
            message = "Job URL must be a valid HTTP or HTTPS URL.")
    @Schema(description = "Optional HTTP or HTTPS link to the job posting.", example = "https://careers.example.com/jobs/123")
    private String jobUrl;
    @Column(length = 255)
    @Size(max = 255)
    private String recruiterName;
    @Column(length = 50)
    @Size(max = 50)
    private String recruiterPhone;
    @Column(columnDefinition = "text")
    private String jobDescription;
    @Column(length = 255)
    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private String jobDescriptionFileName;
    @Column(columnDefinition = "text")
    private String jobDescriptionFileContentBase64;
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
    public LocalDate getFollowUpDate() { return followUpDate; }
    public void setFollowUpDate(LocalDate followUpDate) { this.followUpDate = followUpDate; }
    public String getJobUrl() { return jobUrl; }
    public void setJobUrl(String jobUrl) { this.jobUrl = jobUrl; }
    public String getRecruiterName() { return recruiterName; }
    public void setRecruiterName(String recruiterName) { this.recruiterName = recruiterName; }
    public String getRecruiterPhone() { return recruiterPhone; }
    public void setRecruiterPhone(String recruiterPhone) { this.recruiterPhone = recruiterPhone; }
    public String getJobDescription() { return jobDescription; }
    public void setJobDescription(String jobDescription) { this.jobDescription = jobDescription; }
    public String getJobDescriptionFileName() { return jobDescriptionFileName; }
    public void setJobDescriptionFileName(String jobDescriptionFileName) { this.jobDescriptionFileName = jobDescriptionFileName; }
    @JsonIgnore
    public String getJobDescriptionFileContentBase64() { return jobDescriptionFileContentBase64; }
    @JsonIgnore
    public void setJobDescriptionFileContentBase64(String jobDescriptionFileContentBase64) {
        this.jobDescriptionFileContentBase64 = jobDescriptionFileContentBase64;
    }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}