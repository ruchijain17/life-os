package com.ruchi.lifeos.revisits;

import com.ruchi.lifeos.events.OutboxEventWriter;
import com.ruchi.lifeos.job.InterviewFeedback;
import com.ruchi.lifeos.job.JobApplication;
import com.ruchi.lifeos.learnings.LearningTopic;
import java.time.Instant;
import java.util.Locale;
import java.util.Objects;
import java.util.UUID;
import org.springframework.stereotype.Component;

import static com.ruchi.lifeos.revisits.RevisitEvent.Action.CANCEL;
import static com.ruchi.lifeos.revisits.RevisitEvent.Action.UPSERT;
import static com.ruchi.lifeos.revisits.RevisitEvent.Reason.JOB_FOLLOW_UP;
import static com.ruchi.lifeos.revisits.RevisitEvent.Reason.LEARNING_REVIEW;
import static com.ruchi.lifeos.revisits.RevisitEvent.Reason.MISSED_INTERVIEW_CONTENT;
import static com.ruchi.lifeos.revisits.RevisitEvent.SourceType.INTERVIEW;
import static com.ruchi.lifeos.revisits.RevisitEvent.SourceType.JOB;
import static com.ruchi.lifeos.revisits.RevisitEvent.SourceType.LEARNING;

@Component
public class RevisitEligibilityRecorder {
    private final OutboxEventWriter outbox;

    public RevisitEligibilityRecorder(OutboxEventWriter outbox) {
        this.outbox = outbox;
    }

    public void recordLearning(LearningTopic before, LearningTopic current) {
        boolean wasEligible = before != null && isLearningEligible(before.getStatus());
        boolean eligible = isLearningEligible(current.getStatus());
        if (!wasEligible && !eligible) {
            return;
        }

        String label = value(current.getTopic(), "Learning topic");
        String summary = "Status: " + normalizedStatus(current.getStatus());
        if (!eligible) {
            append(CANCEL, LEARNING, current.getId(), LEARNING_REVIEW,
                    label, summary, null, false);
        } else if (!wasEligible || !Objects.equals(before.getTopic(), current.getTopic())
                || !Objects.equals(normalizedStatus(before.getStatus()), normalizedStatus(current.getStatus()))) {
            append(UPSERT, LEARNING, current.getId(), LEARNING_REVIEW,
                    label, summary, null, !wasEligible);
        }
    }

    public void recordInterview(InterviewFeedback before, InterviewFeedback current) {
        boolean wasEligible = before != null && hasContent(before.getWhatIMissed());
        boolean eligible = hasContent(current.getWhatIMissed());
        if (!wasEligible && !eligible) {
            return;
        }

        String label = interviewLabel(current);
        String summary = excerpt(current.getWhatIMissed());
        if (!eligible) {
            append(CANCEL, INTERVIEW, current.getId(), MISSED_INTERVIEW_CONTENT,
                    label, null, null, false);
        } else if (!wasEligible
                || !Objects.equals(before.getCompany(), current.getCompany())
                || !Objects.equals(before.getRound(), current.getRound())
                || !Objects.equals(before.getWhatIMissed(), current.getWhatIMissed())) {
            append(UPSERT, INTERVIEW, current.getId(), MISSED_INTERVIEW_CONTENT,
                    label, summary, null, !wasEligible);
        }
    }

    public void recordJob(JobApplication before, JobApplication current) {
        boolean wasEligible = before != null && before.getFollowUpDate() != null;
        boolean eligible = current.getFollowUpDate() != null;
        if (!wasEligible && !eligible) {
            return;
        }

        String label = "Follow up: " + value(current.getCompany(), "Job application");
        String summary = current.getRecruiterName() == null || current.getRecruiterName().isBlank()
                ? null
                : "Recruiter: " + current.getRecruiterName().trim();
        if (!eligible) {
            append(CANCEL, JOB, current.getId(), JOB_FOLLOW_UP,
                    label, summary, null, false);
        } else if (!wasEligible
                || !Objects.equals(before.getFollowUpDate(), current.getFollowUpDate())
                || !Objects.equals(before.getCompany(), current.getCompany())
                || !Objects.equals(before.getRecruiterName(), current.getRecruiterName())) {
            append(UPSERT, JOB, current.getId(), JOB_FOLLOW_UP,
                    label, summary, current.getFollowUpDate(), !wasEligible);
        }
    }

    private void append(
            RevisitEvent.Action action,
            RevisitEvent.SourceType sourceType,
            Long sourceId,
            RevisitEvent.Reason reason,
            String label,
            String summary,
            java.time.LocalDate dueDate,
            boolean reactivate) {
        RevisitEvent event = new RevisitEvent(
                UUID.randomUUID(),
                1,
                action,
                sourceType,
                sourceId,
                reason,
                label,
                summary,
                dueDate,
                reactivate,
                Instant.now());
        String eventKey = sourceType + ":" + sourceId + ":" + reason;
        outbox.enqueue(eventKey, event);
    }

    private static boolean isLearningEligible(String status) {
        String normalized = normalizedStatus(status);
        return "REVISE".equals(normalized) || "WEAK".equals(normalized);
    }

    private static String normalizedStatus(String status) {
        return status == null ? "" : status.trim().toUpperCase(Locale.ROOT);
    }

    private static boolean hasContent(String value) {
        return value != null && !value.isBlank();
    }

    private static String interviewLabel(InterviewFeedback feedback) {
        String company = value(feedback.getCompany(), "Interview");
        return feedback.getRound() == null || feedback.getRound().isBlank()
                ? company + " interview gaps"
                : company + " - " + feedback.getRound().trim() + " interview gaps";
    }

    private static String value(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value.trim();
    }

    private static String excerpt(String value) {
        String normalized = value.trim().replaceAll("\\s+", " ");
        return normalized.length() <= 300 ? normalized : normalized.substring(0, 297) + "...";
    }
}
