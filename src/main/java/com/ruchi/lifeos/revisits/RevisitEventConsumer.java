package com.ruchi.lifeos.revisits;

import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

@Component
public class RevisitEventConsumer {
    private final ObjectMapper objectMapper;
    private final RevisitItemService revisitItemService;

    public RevisitEventConsumer(ObjectMapper objectMapper, RevisitItemService revisitItemService) {
        this.objectMapper = objectMapper;
        this.revisitItemService = revisitItemService;
    }

    @KafkaListener(
            topics = "${lifeos.kafka.topic:lifeos.revisit-events.v1}",
            groupId = "${lifeos.kafka.consumer-group:lifeos-revisit-processor}")
    public void consume(String payload) {
        final RevisitEvent event;
        try {
            event = objectMapper.readValue(payload, RevisitEvent.class);
        } catch (JacksonException exception) {
            throw new IllegalArgumentException("Could not deserialize revisit event.", exception);
        }
        revisitItemService.apply(event);
    }
}
