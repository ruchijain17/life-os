package com.ruchi.lifeos.events;

import com.ruchi.lifeos.revisits.RevisitEvent;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;
import java.time.Instant;
import java.util.UUID;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Component
public class OutboxEventWriter {
    private final OutboxEventRepository repository;
    private final ObjectMapper objectMapper;

    public OutboxEventWriter(OutboxEventRepository repository, ObjectMapper objectMapper) {
        this.repository = repository;
        this.objectMapper = objectMapper;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void enqueue(String eventKey, RevisitEvent event) {
        try {
            repository.save(new OutboxEvent(
                    event.eventId(),
                    eventKey,
                    objectMapper.writeValueAsString(event),
                    Instant.now()));
        } catch (JacksonException exception) {
            throw new IllegalStateException("Could not serialize revisit event " + event.eventId(), exception);
        }
    }
}
