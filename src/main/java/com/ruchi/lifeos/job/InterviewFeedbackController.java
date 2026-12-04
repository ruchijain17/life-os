package com.ruchi.lifeos.job;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/interview-feedback")
@CrossOrigin(origins = "*")
@Tag(name = "Interview feedback", description = "Save and review interview reflections.")
public class InterviewFeedbackController {

    private final InterviewFeedbackService service;
    
    public InterviewFeedbackController(InterviewFeedbackService service) { this.service = service; }

    @GetMapping
    @Operation(summary = "List interview feedback")
    @ApiResponse(responseCode = "200", description = "Interview feedback returned.")
    public List<InterviewFeedback> getAll() { return service.getAll(); }

    @PostMapping
    @Operation(summary = "Create interview feedback")
    @ApiResponse(responseCode = "200", description = "Interview feedback created.")
    public InterviewFeedback create(@RequestBody InterviewFeedback feedback) { return service.create(feedback); }

    @PutMapping("/{id}")
    @Operation(summary = "Replace interview feedback")
    @ApiResponse(responseCode = "200", description = "Interview feedback updated.")
    public InterviewFeedback update(
            @PathVariable Long id,
            @RequestBody InterviewFeedback feedback) {
        return service.update(id, feedback);
    }
}