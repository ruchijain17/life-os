package com.ruchi.lifeos.job;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/jobs")
@CrossOrigin(origins = "*")
@Tag(name = "Job applications", description = "Track job applications and their current status.")
public class JobController {

    private final JobApplicationService service;
    
    public JobController(JobApplicationService service) { this.service = service; }

    @GetMapping
    @Operation(summary = "List job applications")
    @ApiResponse(responseCode = "200", description = "Job applications returned.")
    public List<JobApplication> getAll() { return service.getAll(); }

    @PostMapping
    @Operation(summary = "Create a job application")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Job application created."),
            @ApiResponse(responseCode = "400", description = "The job URL is invalid.")
    })
    public JobApplication create(@Valid @RequestBody JobApplication job) { return service.create(job); }

    @PutMapping("/{id}")
    @Operation(summary = "Replace a job application")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Job application updated."),
            @ApiResponse(responseCode = "400", description = "The job URL is invalid."),
            @ApiResponse(responseCode = "404", description = "Job application not found.")
    })
    public JobApplication update(
            @PathVariable Long id,
            @Valid @RequestBody JobApplication job) {
        return service.update(id, job);
    }

    @PostMapping(value = "/{id}/job-description-document", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload a job description document")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Job description document uploaded."),
            @ApiResponse(responseCode = "400", description = "The uploaded file is empty or has an invalid filename."),
            @ApiResponse(responseCode = "404", description = "Job application not found."),
            @ApiResponse(responseCode = "413", description = "The uploaded file exceeds 10 MB.")
    })
    public JobApplication uploadJobDescriptionDocument(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) throws IOException {
        return service.uploadJobDescriptionDocument(id, file);
    }

    @GetMapping("/{id}/job-description-document")
    @Operation(summary = "Download the attached job description document")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "The original document is returned as a download."),
            @ApiResponse(responseCode = "404", description = "Job application or attached document not found.")
    })
    public ResponseEntity<byte[]> downloadJobDescriptionDocument(@PathVariable Long id) {
        JobApplicationService.JobDescriptionDownload document =
                service.getJobDescriptionDocument(id);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment()
                        .filename(document.fileName(), StandardCharsets.UTF_8)
                        .build()
                        .toString())
                .body(document.content());
    }
}