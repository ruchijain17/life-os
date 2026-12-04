package com.ruchi.lifeos.revisits;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record RevisitEvent(
        UUID eventId,
        int schemaVersion,
        Action action,
        SourceType sourceType,
        Long sourceId,
        Reason reason,
        String label,
        String summary,
        LocalDate dueDate,
        boolean reactivate,
        Instant occurredAt) {

    public enum Action {
        UPSERT,
        CANCEL
    }

    public enum SourceType {
        LEARNING,
        INTERVIEW,
        JOB
    }

    public enum Reason {
        LEARNING_REVIEW,
        MISSED_INTERVIEW_CONTENT,
        JOB_FOLLOW_UP
    }
}
