package com.ruchi.lifeos.learnings;

import java.util.List;
import com.ruchi.lifeos.revisits.RevisitEligibilityRecorder;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class LearningTopicService {

    private final LearningTopicRepository repo;
    private final RevisitEligibilityRecorder revisitEligibilityRecorder;

    public LearningTopicService(
            LearningTopicRepository repo,
            RevisitEligibilityRecorder revisitEligibilityRecorder) {
        this.repo = repo;
        this.revisitEligibilityRecorder = revisitEligibilityRecorder;
    }

    @Transactional(readOnly = true)
    public List<LearningTopic> getAll() {
        return repo.findAll();
    }

    @Transactional
    public LearningTopic create(LearningTopic topic) {
        LearningTopic saved = repo.save(topic);
        revisitEligibilityRecorder.recordLearning(null, saved);
        return saved;
    }

    @Transactional
    public LearningTopic update(Long id, LearningTopic changes) {
        LearningTopic existing = repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Learning topic not found: " + id));
        LearningTopic before = new LearningTopic();
        before.setTopic(existing.getTopic());
        before.setStatus(existing.getStatus());
        existing.setTopic(changes.getTopic());
        existing.setCategory(changes.getCategory());
        existing.setRealLifeExample(changes.getRealLifeExample());
        existing.setMyNotes(changes.getMyNotes());
        existing.setPossibleQuestions(changes.getPossibleQuestions());
        existing.setStatus(changes.getStatus());
        existing.setLearnedDate(changes.getLearnedDate());
        LearningTopic saved = repo.save(existing);
        revisitEligibilityRecorder.recordLearning(before, saved);
        return saved;
    }
}
