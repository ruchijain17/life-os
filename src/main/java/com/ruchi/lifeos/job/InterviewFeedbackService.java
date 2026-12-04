package com.ruchi.lifeos.job;

import java.util.List;
import com.ruchi.lifeos.revisits.RevisitEligibilityRecorder;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class InterviewFeedbackService {

    private final InterviewFeedbackRepository repo;
    private final RevisitEligibilityRecorder revisitEligibilityRecorder;

    public InterviewFeedbackService(
            InterviewFeedbackRepository repo,
            RevisitEligibilityRecorder revisitEligibilityRecorder) {
        this.repo = repo;
        this.revisitEligibilityRecorder = revisitEligibilityRecorder;
    }

    @Transactional(readOnly = true)
    public List<InterviewFeedback> getAll() {
        return repo.findAll();
    }

    @Transactional
    public InterviewFeedback create(InterviewFeedback feedback) {
        InterviewFeedback saved = repo.save(feedback);
        revisitEligibilityRecorder.recordInterview(null, saved);
        return saved;
    }

    @Transactional
    public InterviewFeedback update(Long id, InterviewFeedback changes) {
        InterviewFeedback existing = repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Interview feedback not found: " + id));
        InterviewFeedback before = new InterviewFeedback();
        before.setCompany(existing.getCompany());
        before.setRound(existing.getRound());
        before.setWhatIMissed(existing.getWhatIMissed());
        existing.setCompany(changes.getCompany());
        existing.setInterviewDate(changes.getInterviewDate());
        existing.setRound(changes.getRound());
        existing.setInterviewProcess(changes.getInterviewProcess());
        existing.setQuickNotes(changes.getQuickNotes());
        existing.setQuestionsAsked(changes.getQuestionsAsked());
        existing.setWhatIMissed(changes.getWhatIMissed());
        existing.setWhatILearned(changes.getWhatILearned());
        existing.setHowIFelt(changes.getHowIFelt());
        existing.setNextAction(changes.getNextAction());
        InterviewFeedback saved = repo.save(existing);
        revisitEligibilityRecorder.recordInterview(before, saved);
        return saved;
    }
}
