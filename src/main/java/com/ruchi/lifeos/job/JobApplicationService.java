package com.ruchi.lifeos.job;

import java.io.IOException;
import java.util.Base64;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import com.ruchi.lifeos.revisits.RevisitEligibilityRecorder;

@Service
public class JobApplicationService {

    private static final long MAX_DOCUMENT_SIZE_BYTES = 10L * 1024 * 1024;
    private final JobApplicationRepository repo;
    private final RevisitEligibilityRecorder revisitEligibilityRecorder;

    public JobApplicationService(
            JobApplicationRepository repo,
            RevisitEligibilityRecorder revisitEligibilityRecorder) {
        this.repo = repo;
        this.revisitEligibilityRecorder = revisitEligibilityRecorder;
    }

    @Transactional(readOnly = true)
    public List<JobApplication> getAll() {
        return repo.findAll();
    }

    @Transactional
    public JobApplication create(JobApplication job) {
        JobApplication saved = repo.save(job);
        revisitEligibilityRecorder.recordJob(null, saved);
        return saved;
    }

    @Transactional
    public JobApplication update(Long id, JobApplication changes) {
        JobApplication existing = repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Job application not found: " + id));
        JobApplication before = new JobApplication();
        before.setCompany(existing.getCompany());
        before.setFollowUpDate(existing.getFollowUpDate());
        before.setRecruiterName(existing.getRecruiterName());
        existing.setCompany(changes.getCompany());
        existing.setPortal(changes.getPortal());
        existing.setLocation(changes.getLocation());
        existing.setStatus(changes.getStatus());
        existing.setSalaryExpected(changes.getSalaryExpected());
        existing.setAppliedDate(changes.getAppliedDate());
        existing.setFollowUpDate(changes.getFollowUpDate());
        existing.setJobUrl(changes.getJobUrl());
        existing.setRecruiterName(changes.getRecruiterName());
        existing.setRecruiterPhone(changes.getRecruiterPhone());
        existing.setJobDescription(changes.getJobDescription());
        existing.setNotes(changes.getNotes());
        JobApplication saved = repo.save(existing);
        revisitEligibilityRecorder.recordJob(before, saved);
        return saved;
    }

    @Transactional
    public JobApplication uploadJobDescriptionDocument(Long id, MultipartFile file) throws IOException {
        JobApplication existing = findById(id);
        if (file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The uploaded file is empty.");
        }
        if (file.getSize() > MAX_DOCUMENT_SIZE_BYTES) {
            throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE, "Job description files must be 10 MB or smaller.");
        }

        String fileName = StringUtils.cleanPath(file.getOriginalFilename() == null
                ? ""
                : file.getOriginalFilename()).replace('\\', '/');
        int lastSlash = fileName.lastIndexOf('/');
        if (lastSlash >= 0) {
            fileName = fileName.substring(lastSlash + 1);
        }
        if (fileName.isBlank()) {
            fileName = "job-description";
        }
        if (fileName.length() > 255) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The uploaded filename must be 255 characters or fewer.");
        }

        existing.setJobDescriptionFileName(fileName);
        existing.setJobDescriptionFileContentBase64(
                Base64.getEncoder().encodeToString(file.getBytes()));
        return repo.save(existing);
    }

    @Transactional(readOnly = true)
    public JobDescriptionDownload getJobDescriptionDocument(Long id) {
        JobApplication job = findById(id);
        if (job.getJobDescriptionFileContentBase64() == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No job description document is attached.");
        }
        return new JobDescriptionDownload(
                job.getJobDescriptionFileName(),
                Base64.getDecoder().decode(job.getJobDescriptionFileContentBase64()));
    }

    private JobApplication findById(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Job application not found: " + id));
    }

    public record JobDescriptionDownload(String fileName, byte[] content) {}
}
