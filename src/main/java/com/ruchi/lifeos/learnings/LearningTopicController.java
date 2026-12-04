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

    private final LearningTopicService service;
    
    public LearningTopicController(LearningTopicService service) { this.service = service; }

    @GetMapping
    @Operation(summary = "List learning topics")
    @ApiResponse(responseCode = "200", description = "Learning topics returned.")
    public List<LearningTopic> getAll() { return service.getAll(); }

    @PostMapping
    @Operation(summary = "Create a learning topic")
    @ApiResponse(responseCode = "200", description = "Learning topic created.")
    public LearningTopic create(@RequestBody LearningTopic topic) { return service.create(topic); }

    @PutMapping("/{id}")
    @Operation(summary = "Replace a learning topic")
    @ApiResponse(responseCode = "200", description = "Learning topic updated.")
    public LearningTopic update(
            @PathVariable Long id,
            @RequestBody LearningTopic topic) {
        return service.update(id, topic);
    }
}