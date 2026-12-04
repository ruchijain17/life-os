package com.ruchi.lifeos.events;

import java.time.Instant;
import java.util.List;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(
        name = "lifeos.kafka.outbox-publisher-enabled",
        havingValue = "true",
        matchIfMissing = true)
public class OutboxEventPublisher {
    private static final Logger logger = LoggerFactory.getLogger(OutboxEventPublisher.class);

    private final OutboxEventRepository repository;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final String topic;

    public OutboxEventPublisher(
            OutboxEventRepository repository,
            KafkaTemplate<String, String> kafkaTemplate,
            @Value("${lifeos.kafka.topic:lifeos.revisit-events.v1}") String topic) {
        this.repository = repository;
        this.kafkaTemplate = kafkaTemplate;
        this.topic = topic;
    }

    @Scheduled(fixedDelayString = "${lifeos.kafka.outbox-poll-interval-ms:1000}")
    public void publishPendingEvents() {
        List<OutboxEvent> pendingEvents =
                repository.findTop50ByPublishedAtIsNullOrderByCreatedAtAsc();

        for (OutboxEvent event : pendingEvents) {
            try {
                kafkaTemplate.send(topic, event.getEventKey(), event.getPayload())
                        .get(10, TimeUnit.SECONDS);
            } catch (InterruptedException exception) {
                Thread.currentThread().interrupt();
                logger.error("Interrupted while publishing outbox event {}", event.getId(), exception);
                return;
            } catch (ExecutionException | TimeoutException exception) {
                logger.error("Could not publish outbox event {}; it will be retried", event.getId(), exception);
                return;
            }

            event.setPublishedAt(Instant.now());
            repository.save(event);
        }
    }
}
