package com.ruchi.lifeos.learnings;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/learnings")
@CrossOrigin(origins = "*")
@Tag(name = "Learning topics", description = "Track topics, notes, and review status.")
public class LearningTopicController {

    private final LearningTopicRepository repo;
    
    public LearningTopicController(LearningTopicRepository repo) { this.repo = repo; }

    @GetMapping
    @Operation(summary = "List learning topics")
    @ApiResponse(responseCode = "200", description = "Learning topics returned.")
    public List<LearningTopic> getAll() { return repo.findAll(); }

    @PostMapping
    @Operation(summary = "Create a learning topic")
    @ApiResponse(responseCode = "200", description = "Learning topic created.")
    public LearningTopic create(@RequestBody LearningTopic topic) { return repo.save(topic); }
}