package com.ruchi.lifeos.revisits;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RevisitItemRepository extends JpaRepository<RevisitItem, Long> {
    Optional<RevisitItem> findBySourceTypeAndSourceIdAndReason(
            RevisitEvent.SourceType sourceType,
            Long sourceId,
            RevisitEvent.Reason reason);

    long countBySourceTypeAndSourceIdAndReason(
            RevisitEvent.SourceType sourceType,
            Long sourceId,
            RevisitEvent.Reason reason);

    List<RevisitItem> findAllByStatusNotOrderByDueDateAscUpdatedAtDesc(RevisitItem.Status status);
}
