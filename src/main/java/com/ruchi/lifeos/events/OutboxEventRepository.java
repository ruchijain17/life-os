package com.ruchi.lifeos.events;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OutboxEventRepository extends JpaRepository<OutboxEvent, UUID> {
    List<OutboxEvent> findTop50ByPublishedAtIsNullOrderByCreatedAtAsc();

    List<OutboxEvent> findAllByEventKeyOrderByCreatedAtAsc(String eventKey);
}
