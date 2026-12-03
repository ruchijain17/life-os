package main.java.com.ruchi.lifeos.job;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/jobs")
@CrossOrigin(origins = "*")
public class LearningTopicController {
    private final LearningTopicRepository repo;
    public LearningTopicController(LearningTopicRepository repo) { this.repo = repo; }

    @GetMapping
    public List<LearningTopic> getAll() { return repo.findAll(); }

    @PostMapping
    public LearningTopic create(@RequestBody LearningTopic topic) { return repo.save(topic); }
}