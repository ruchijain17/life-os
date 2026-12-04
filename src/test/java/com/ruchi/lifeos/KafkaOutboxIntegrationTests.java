package com.ruchi.lifeos;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.awaitility.Awaitility.await;

import com.ruchi.lifeos.events.OutboxEventRepository;
import com.ruchi.lifeos.learnings.LearningTopic;
import com.ruchi.lifeos.learnings.LearningTopicService;
import com.ruchi.lifeos.revisits.RevisitEvent;
import com.ruchi.lifeos.revisits.RevisitItem;
import com.ruchi.lifeos.revisits.RevisitItemRepository;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.kafka.test.context.EmbeddedKafka;
import org.springframework.test.annotation.DirtiesContext;

@SpringBootTest(
        webEnvironment = SpringBootTest.WebEnvironment.NONE,
        properties = {
                "spring.kafka.listener.auto-startup=true",
                "lifeos.kafka.outbox-publisher-enabled=true"
        })
@EmbeddedKafka(
        partitions = 1,
        topics = "lifeos.revisit-events.v1",
        bootstrapServersProperty = "spring.kafka.bootstrap-servers")
@DirtiesContext
class KafkaOutboxIntegrationTests {
    @Autowired
    private LearningTopicService learningTopicService;

    @Autowired
    private OutboxEventRepository outboxEventRepository;

    @Autowired
    private RevisitItemRepository revisitItemRepository;

    @Test
    void publishesOutboxEventToKafkaAndConsumesItAsARevisit() {
        LearningTopic topic = new LearningTopic();
        topic.setTopic("Kafka partitions");
        topic.setStatus("WEAK");
        LearningTopic saved = learningTopicService.create(topic);
        String eventKey = "LEARNING:" + saved.getId() + ":LEARNING_REVIEW";

        await().atMost(Duration.ofSeconds(20)).untilAsserted(() -> {
            var itemOptional = revisitItemRepository.findBySourceTypeAndSourceIdAndReason(
                    RevisitEvent.SourceType.LEARNING,
                    saved.getId(),
                    RevisitEvent.Reason.LEARNING_REVIEW);
            assertTrue(itemOptional.isPresent());
            RevisitItem item = itemOptional.orElseThrow();
            assertEquals(RevisitItem.Status.PENDING, item.getStatus());
            assertEquals("Kafka partitions", item.getLabel());
            var outboxEvents = outboxEventRepository.findAllByEventKeyOrderByCreatedAtAsc(eventKey);
            assertTrue(!outboxEvents.isEmpty());
            assertNotNull(outboxEvents.get(0).getPublishedAt());
        });

        assertEquals(1, revisitItemRepository.countBySourceTypeAndSourceIdAndReason(
                RevisitEvent.SourceType.LEARNING,
                saved.getId(),
                RevisitEvent.Reason.LEARNING_REVIEW));
        assertEquals(1, outboxEventRepository.findAllByEventKeyOrderByCreatedAtAsc(eventKey).size());
    }
}
