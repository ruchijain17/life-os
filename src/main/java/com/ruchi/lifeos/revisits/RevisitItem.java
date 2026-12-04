package com.ruchi.lifeos.revisits;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "revisit_item", uniqueConstraints = @UniqueConstraint(
        name = "uk_revisit_source_reason",
        columnNames = { "source_type", "source_id", "reason" }))
public class RevisitItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(name = "source_type", nullable = false, length = 20)
    private RevisitEvent.SourceType sourceType;

    @Column(name = "source_id", nullable = false)
    private Long sourceId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private RevisitEvent.Reason reason;

    @Column(nullable = false, length = 255)
    private String label;

    @Column(length = 500)
    private String summary;

    @Column(name = "due_date")
    private LocalDate dueDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Status status;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected RevisitItem() {}

    public RevisitItem(
            RevisitEvent event,
            Status status) {
        this.sourceType = event.sourceType();
        this.sourceId = event.sourceId();
        this.reason = event.reason();
        this.label = event.label();
        this.summary = event.summary();
        this.dueDate = event.dueDate();
        this.status = status;
        this.updatedAt = event.occurredAt();
    }

    public void apply(RevisitEvent event) {
        this.label = event.label();
        this.summary = event.summary();
        this.dueDate = event.dueDate();
        this.updatedAt = event.occurredAt();
        if (event.reactivate() || this.status == Status.CANCELLED) {
            this.status = Status.PENDING;
        }
    }

    public void cancel(Instant occurredAt) {
        if (status != Status.DONE) {
            status = Status.CANCELLED;
            updatedAt = occurredAt;
        }
    }

    public void markDone(Instant completedAt) {
        if (status != Status.CANCELLED) {
            status = Status.DONE;
            updatedAt = completedAt;
        }
    }

    public Long getId() { return id; }
    public RevisitEvent.SourceType getSourceType() { return sourceType; }
    public Long getSourceId() { return sourceId; }
    public RevisitEvent.Reason getReason() { return reason; }
    public String getLabel() { return label; }
    public String getSummary() { return summary; }
    public LocalDate getDueDate() { return dueDate; }
    public Status getStatus() { return status; }
    public Instant getUpdatedAt() { return updatedAt; }

    public enum Status {
        PENDING,
        DONE,
        CANCELLED
    }
}
