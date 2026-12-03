package com.ruchi.lifeos.job;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/jobs")
@CrossOrigin(origins = "*")
@Tag(name = "Job applications", description = "Track job applications and their current status.")
public class JobController {

    private final JobApplicationRepository repo;
    
    public JobController(JobApplicationRepository repo) { this.repo = repo; }

    @GetMapping
    @Operation(summary = "List job applications")
    @ApiResponse(responseCode = "200", description = "Job applications returned.")
    public List<JobApplication> getAll() { return repo.findAll(); }

    @PostMapping
    @Operation(summary = "Create a job application")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Job application created."),
            @ApiResponse(responseCode = "400", description = "The job URL is invalid.")
    })
    public JobApplication create(@Valid @RequestBody JobApplication job) { return repo.save(job); }
}