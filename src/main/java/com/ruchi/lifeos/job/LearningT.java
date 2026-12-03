package main.java.com.ruchi.lifeos.job;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/jobs")
@CrossOrigin(origins = "*")
public class LearningT {
    private final JobApplicationRepository repo;
    public LearningT(JobApplicationRepository repo) { this.repo = repo; }

    @GetMapping
    public List<JobApplication> getAll() { return repo.findAll(); }

    @PostMapping
    public JobApplication create(@RequestBody JobApplication job) { return repo.save(job); }
}