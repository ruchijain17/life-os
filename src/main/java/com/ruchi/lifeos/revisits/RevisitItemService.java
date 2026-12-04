package com.ruchi.lifeos.revisits;

import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class RevisitItemService {
    private final RevisitItemRepository repository;

    public RevisitItemService(RevisitItemRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<RevisitItem> getActiveItems() {
        return repository.findAllByStatusNotOrderByDueDateAscUpdatedAtDesc(
                RevisitItem.Status.CANCELLED);
    }

    @Transactional
    public void apply(RevisitEvent event) {
        RevisitItem item = repository.findBySourceTypeAndSourceIdAndReason(
                event.sourceType(), event.sourceId(), event.reason()).orElse(null);
        if (event.action() == RevisitEvent.Action.CANCEL) {
            if (item != null) {
                item.cancel(event.occurredAt());
            }
            return;
        }

        if (item == null) {
            repository.save(new RevisitItem(event, RevisitItem.Status.PENDING));
        } else {
            item.apply(event);
        }
    }

    @Transactional
    public RevisitItem markDone(Long id) {
        RevisitItem item = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Revisit item not found: " + id));
        if (item.getStatus() == RevisitItem.Status.CANCELLED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "A cancelled revisit item cannot be completed.");
        }
        item.markDone(Instant.now());
        return item;
    }
}
