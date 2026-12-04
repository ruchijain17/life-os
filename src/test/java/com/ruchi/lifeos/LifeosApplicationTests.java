package com.ruchi.lifeos;

import com.ruchi.lifeos.events.OutboxEvent;
import com.ruchi.lifeos.events.OutboxEventRepository;
import com.ruchi.lifeos.revisits.RevisitEvent;
import com.ruchi.lifeos.revisits.RevisitEventConsumer;
import com.ruchi.lifeos.revisits.RevisitItem;
import com.ruchi.lifeos.revisits.RevisitItemRepository;
import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.ByteArrayOutputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.core.env.Environment;
import org.junit.jupiter.api.Test;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class LifeosApplicationTests {

	@Autowired
	private Environment environment;

	@Autowired
	private OutboxEventRepository outboxEventRepository;

	@Autowired
	private RevisitEventConsumer revisitEventConsumer;

	@Autowired
	private RevisitItemRepository revisitItemRepository;

	@Test
	void contextLoads() {
	}

	@Test
	void openApiDocumentListsLifeOsResources() throws Exception {
		int port = environment.getRequiredProperty("local.server.port", Integer.class);
		HttpRequest request = HttpRequest.newBuilder()
				.uri(URI.create("http://localhost:" + port + "/v3/api-docs"))
				.GET()
				.build();
		HttpResponse<String> response = HttpClient.newHttpClient()
				.send(request, HttpResponse.BodyHandlers.ofString());

		assertEquals(200, response.statusCode());
		assertTrue(response.body().contains("\"title\":\"Life OS API\""));
		assertTrue(response.body().contains("\"/api/jobs\""));
		assertTrue(response.body().contains("\"/api/interview-feedback\""));
		assertTrue(response.body().contains("\"/api/learnings\""));
		assertTrue(response.body().contains("\"/api/revisits\""));
		assertTrue(response.body().contains("\"jobUrl\""));
		assertTrue(response.body().contains("\"recruiterName\""));
		assertTrue(response.body().contains("\"recruiterPhone\""));
		assertTrue(response.body().contains("\"400\""));
	}

	@Test
	void swaggerUiPageIsAvailable() throws Exception {
		int port = environment.getRequiredProperty("local.server.port", Integer.class);
		HttpRequest request = HttpRequest.newBuilder()
				.uri(URI.create("http://localhost:" + port + "/swagger-ui.html"))
				.GET()
				.build();
		HttpClient client = HttpClient.newBuilder()
				.followRedirects(HttpClient.Redirect.NORMAL)
				.build();
		HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

		assertEquals(200, response.statusCode());
		assertTrue(response.body().toLowerCase().contains("swagger"));
	}

	@Test
	void createsJobWithHttpUrl() throws Exception {
		int port = environment.getRequiredProperty("local.server.port", Integer.class);
		HttpRequest request = HttpRequest.newBuilder()
				.uri(URI.create("http://localhost:" + port + "/api/jobs"))
				.header("Content-Type", "application/json")
				.POST(HttpRequest.BodyPublishers.ofString(
						"{\"company\":\"Example\",\"jobUrl\":\"https://careers.example.com/jobs/123\","
								+ "\"recruiterName\":\"Taylor Recruiter\",\"recruiterPhone\":\"+1 555 0100\"}"))
				.build();
		HttpResponse<String> response = HttpClient.newHttpClient()
				.send(request, HttpResponse.BodyHandlers.ofString());

		assertEquals(200, response.statusCode());
		assertTrue(response.body().contains("\"jobUrl\":\"https://careers.example.com/jobs/123\""));
		assertTrue(response.body().contains("\"recruiterName\":\"Taylor Recruiter\""));
		assertTrue(response.body().contains("\"recruiterPhone\":\"+1 555 0100\""));
	}

	@Test
	void updatesJobApplication() throws Exception {
		int port = environment.getRequiredProperty("local.server.port", Integer.class);
		HttpClient client = HttpClient.newHttpClient();
		HttpResponse<String> created = client.send(jsonRequest(
				port, "/api/jobs", "POST",
				"{\"company\":\"Original company\",\"status\":\"APPLIED\"}"),
				HttpResponse.BodyHandlers.ofString());
		long id = responseId(created.body());

		HttpResponse<String> updated = client.send(jsonRequest(
				port, "/api/jobs/" + id, "PUT",
				"{\"company\":\"Updated company\",\"status\":\"INTERVIEW\",\"recruiterName\":\"Jordan\","
						+ "\"recruiterPhone\":\"+44 20 1234 5678\",\"notes\":\"Technical round scheduled\"}"),
				HttpResponse.BodyHandlers.ofString());

		assertEquals(200, updated.statusCode());
		assertTrue(updated.body().contains("\"id\":" + id));
		assertTrue(updated.body().contains("\"company\":\"Updated company\""));
		assertTrue(updated.body().contains("\"recruiterName\":\"Jordan\""));
		assertTrue(updated.body().contains("\"recruiterPhone\":\"+44 20 1234 5678\""));
		assertTrue(updated.body().contains("\"notes\":\"Technical round scheduled\""));
	}

	@Test
	void storesAndDownloadsJobDescriptionDocument() throws Exception {
		int port = environment.getRequiredProperty("local.server.port", Integer.class);
		HttpClient client = HttpClient.newHttpClient();
		HttpResponse<String> created = client.send(jsonRequest(
				port, "/api/jobs", "POST",
				"{\"company\":\"Example\",\"jobDescription\":\"Must have Kafka experience\"}"),
				HttpResponse.BodyHandlers.ofString());
		long id = responseId(created.body());
		byte[] documentBytes = { 0, 1, 2, 10, 13, 127, -1 };

		HttpResponse<String> uploaded = client.send(
				multipartRequest(port, "/api/jobs/" + id + "/job-description-document",
						"role brief.pdf", "application/pdf", documentBytes),
				HttpResponse.BodyHandlers.ofString());

		assertEquals(200, uploaded.statusCode());
		assertTrue(uploaded.body().contains("\"jobDescription\":\"Must have Kafka experience\""));
		assertTrue(uploaded.body().contains("\"jobDescriptionFileName\":\"role brief.pdf\""));
		assertFalse(uploaded.body().contains("jobDescriptionFileContentBase64"));

		HttpResponse<byte[]> downloaded = client.send(HttpRequest.newBuilder()
				.uri(URI.create("http://localhost:" + port
						+ "/api/jobs/" + id + "/job-description-document"))
				.GET()
				.build(), HttpResponse.BodyHandlers.ofByteArray());

		assertEquals(200, downloaded.statusCode());
		assertArrayEquals(documentBytes, downloaded.body());
	}

	@Test
	void rejectsJobUrlWithUnsupportedScheme() throws Exception {
		int port = environment.getRequiredProperty("local.server.port", Integer.class);
		HttpRequest request = HttpRequest.newBuilder()
				.uri(URI.create("http://localhost:" + port + "/api/jobs"))
				.header("Content-Type", "application/json")
				.POST(HttpRequest.BodyPublishers.ofString(
						"{\"company\":\"Example\",\"jobUrl\":\"javascript:alert(1)\"}"))
				.build();
		HttpResponse<String> response = HttpClient.newHttpClient()
				.send(request, HttpResponse.BodyHandlers.ofString());

		assertEquals(400, response.statusCode());
	}

	@Test
	void updatesInterviewFeedback() throws Exception {
		int port = environment.getRequiredProperty("local.server.port", Integer.class);
		HttpClient client = HttpClient.newHttpClient();
		HttpResponse<String> created = client.send(jsonRequest(
				port, "/api/interview-feedback", "POST",
				"{\"company\":\"Original company\",\"quickNotes\":\"Initial notes\"}"),
				HttpResponse.BodyHandlers.ofString());
		long id = responseId(created.body());

		HttpResponse<String> updated = client.send(jsonRequest(
				port, "/api/interview-feedback/" + id, "PUT",
				"{\"company\":\"Updated company\",\"quickNotes\":\"Updated notes\",\"whatILearned\":\"Review transactions\"}"),
				HttpResponse.BodyHandlers.ofString());

		assertEquals(200, updated.statusCode());
		assertTrue(updated.body().contains("\"id\":" + id));
		assertTrue(updated.body().contains("\"company\":\"Updated company\""));
		assertTrue(updated.body().contains("\"quickNotes\":\"Updated notes\""));
		assertTrue(updated.body().contains("\"whatILearned\":\"Review transactions\""));
	}

	@Test
	void createsInterviewFeedbackWithLongReflectionText() throws Exception {
		int port = environment.getRequiredProperty("local.server.port", Integer.class);
		String longText = "Detailed interview reflection ".repeat(20);
		String requestBody = String.format(
				"{\"company\":\"Example\",\"interviewProcess\":\"%s\",\"quickNotes\":\"%s\",\"questionsAsked\":\"%s\",\"whatIMissed\":\"%s\",\"whatILearned\":\"%s\",\"nextAction\":\"%s\"}",
				longText, longText, longText, longText, longText, longText);
		HttpRequest request = HttpRequest.newBuilder()
				.uri(URI.create("http://localhost:" + port + "/api/interview-feedback"))
				.header("Content-Type", "application/json")
				.POST(HttpRequest.BodyPublishers.ofString(requestBody))
				.build();
		HttpResponse<String> response = HttpClient.newHttpClient()
				.send(request, HttpResponse.BodyHandlers.ofString());

		assertEquals(200, response.statusCode());
		assertTrue(response.body().contains("\"interviewProcess\":\"" + longText + "\""));
		assertTrue(response.body().contains("\"quickNotes\":\"" + longText + "\""));
		assertTrue(response.body().contains("\"questionsAsked\":\"" + longText + "\""));
	}

	@Test
	void createsLearningTopicWithPossibleQuestions() throws Exception {
		int port = environment.getRequiredProperty("local.server.port", Integer.class);
		String questionTopics = "ACID properties; isolation levels; transaction anomalies";
		HttpRequest createRequest = HttpRequest.newBuilder()
				.uri(URI.create("http://localhost:" + port + "/api/learnings"))
				.header("Content-Type", "application/json")
				.POST(HttpRequest.BodyPublishers.ofString(
						"{\"topic\":\"Database transactions\",\"possibleQuestions\":\""
								+ questionTopics + "\"}"))
				.build();
		HttpClient client = HttpClient.newHttpClient();
		HttpResponse<String> createResponse = client.send(
				createRequest, HttpResponse.BodyHandlers.ofString());

		assertEquals(200, createResponse.statusCode());
		assertTrue(createResponse.body().contains("\"possibleQuestions\":\"" + questionTopics + "\""));

		HttpRequest listRequest = HttpRequest.newBuilder()
				.uri(URI.create("http://localhost:" + port + "/api/learnings"))
				.GET()
				.build();
		HttpResponse<String> listResponse = client.send(
				listRequest, HttpResponse.BodyHandlers.ofString());

		assertEquals(200, listResponse.statusCode());
		assertTrue(listResponse.body().contains("\"possibleQuestions\":\"" + questionTopics + "\""));
	}

	@Test
	void updatesLearningTopicAndPossibleQuestions() throws Exception {
		int port = environment.getRequiredProperty("local.server.port", Integer.class);
		HttpClient client = HttpClient.newHttpClient();
		HttpResponse<String> created = client.send(jsonRequest(
				port, "/api/learnings", "POST",
				"{\"topic\":\"Transactions\",\"status\":\"LEARNED\"}"),
				HttpResponse.BodyHandlers.ofString());
		long id = responseId(created.body());

		HttpResponse<String> updated = client.send(jsonRequest(
				port, "/api/learnings/" + id, "PUT",
				"{\"topic\":\"Database transactions\",\"status\":\"REVISE\",\"possibleQuestions\":\"Explain isolation levels\"}"),
				HttpResponse.BodyHandlers.ofString());

		assertEquals(200, updated.statusCode());
		assertTrue(updated.body().contains("\"id\":" + id));
		assertTrue(updated.body().contains("\"topic\":\"Database transactions\""));
		assertTrue(updated.body().contains("\"possibleQuestions\":\"Explain isolation levels\""));
	}

	@Test
	void learningEligibilityCreatesAndCancelsIdempotentRevisit() throws Exception {
		int port = environment.getRequiredProperty("local.server.port", Integer.class);
		HttpClient client = HttpClient.newHttpClient();
		HttpResponse<String> created = client.send(jsonRequest(
				port, "/api/learnings", "POST",
				"{\"topic\":\"Kafka partitions\",\"status\":\"weak\"}"),
				HttpResponse.BodyHandlers.ofString());
		long sourceId = responseId(created.body());
		String eventKey = "LEARNING:" + sourceId + ":LEARNING_REVIEW";
		OutboxEvent upsertEvent = outboxEventRepository
				.findAllByEventKeyOrderByCreatedAtAsc(eventKey).get(0);

		revisitEventConsumer.consume(upsertEvent.getPayload());
		revisitEventConsumer.consume(upsertEvent.getPayload());

		var revisit = revisitItemRepository.findBySourceTypeAndSourceIdAndReason(
				RevisitEvent.SourceType.LEARNING, sourceId, RevisitEvent.Reason.LEARNING_REVIEW)
				.orElseThrow();
		assertEquals(RevisitItem.Status.PENDING, revisit.getStatus());
		assertEquals("Kafka partitions", revisit.getLabel());
		assertEquals(1, revisitItemRepository.countBySourceTypeAndSourceIdAndReason(
				RevisitEvent.SourceType.LEARNING, sourceId, RevisitEvent.Reason.LEARNING_REVIEW));

		HttpResponse<String> updated = client.send(jsonRequest(
				port, "/api/learnings/" + sourceId, "PUT",
				"{\"topic\":\"Kafka partitions\",\"status\":\"LEARNED\"}"),
				HttpResponse.BodyHandlers.ofString());
		assertEquals(200, updated.statusCode());

		OutboxEvent cancelEvent = outboxEventRepository
				.findAllByEventKeyOrderByCreatedAtAsc(eventKey).get(1);
		revisitEventConsumer.consume(cancelEvent.getPayload());
		RevisitItem cancelled = revisitItemRepository.findBySourceTypeAndSourceIdAndReason(
				RevisitEvent.SourceType.LEARNING, sourceId, RevisitEvent.Reason.LEARNING_REVIEW)
				.orElseThrow();
		assertEquals(RevisitItem.Status.CANCELLED, cancelled.getStatus());
	}

	@Test
	void interviewMissesAndJobFollowUpCreateRevisitEvents() throws Exception {
		int port = environment.getRequiredProperty("local.server.port", Integer.class);
		HttpClient client = HttpClient.newHttpClient();

		HttpResponse<String> interview = client.send(jsonRequest(
				port, "/api/interview-feedback", "POST",
				"{\"company\":\"Example\",\"round\":\"Technical\","
						+ "\"whatIMissed\":\"Explain consumer-group rebalancing\"}"),
				HttpResponse.BodyHandlers.ofString());
		long interviewId = responseId(interview.body());
		String interviewKey = "INTERVIEW:" + interviewId + ":MISSED_INTERVIEW_CONTENT";
		OutboxEvent interviewEvent = outboxEventRepository
				.findAllByEventKeyOrderByCreatedAtAsc(interviewKey).get(0);
		revisitEventConsumer.consume(interviewEvent.getPayload());

		HttpResponse<String> job = client.send(jsonRequest(
				port, "/api/jobs", "POST",
				"{\"company\":\"Example\",\"followUpDate\":\"2026-12-10\"}"),
				HttpResponse.BodyHandlers.ofString());
		long jobId = responseId(job.body());
		String jobKey = "JOB:" + jobId + ":JOB_FOLLOW_UP";
		OutboxEvent jobEvent = outboxEventRepository
				.findAllByEventKeyOrderByCreatedAtAsc(jobKey).get(0);
		revisitEventConsumer.consume(jobEvent.getPayload());

		assertTrue(revisitItemRepository.findBySourceTypeAndSourceIdAndReason(
				RevisitEvent.SourceType.INTERVIEW,
				interviewId,
				RevisitEvent.Reason.MISSED_INTERVIEW_CONTENT).isPresent());
		RevisitItem jobRevisit = revisitItemRepository.findBySourceTypeAndSourceIdAndReason(
				RevisitEvent.SourceType.JOB, jobId, RevisitEvent.Reason.JOB_FOLLOW_UP)
				.orElseThrow();
		assertEquals("2026-12-10", jobRevisit.getDueDate().toString());
	}

	@Test
	void revisitApiListsItemsAndMarksThemComplete() throws Exception {
		int port = environment.getRequiredProperty("local.server.port", Integer.class);
		HttpClient client = HttpClient.newHttpClient();
		HttpResponse<String> created = client.send(jsonRequest(
				port, "/api/learnings", "POST",
				"{\"topic\":\"Kafka offsets\",\"status\":\"REVISE\"}"),
				HttpResponse.BodyHandlers.ofString());
		long sourceId = responseId(created.body());
		String eventKey = "LEARNING:" + sourceId + ":LEARNING_REVIEW";
		OutboxEvent event = outboxEventRepository
				.findAllByEventKeyOrderByCreatedAtAsc(eventKey).get(0);
		revisitEventConsumer.consume(event.getPayload());
		long revisitId = revisitItemRepository.findBySourceTypeAndSourceIdAndReason(
				RevisitEvent.SourceType.LEARNING, sourceId, RevisitEvent.Reason.LEARNING_REVIEW)
				.orElseThrow().getId();

		HttpResponse<String> listed = client.send(HttpRequest.newBuilder()
				.uri(URI.create("http://localhost:" + port + "/api/revisits"))
				.GET()
				.build(), HttpResponse.BodyHandlers.ofString());
		assertEquals(200, listed.statusCode());
		assertTrue(listed.body().contains("\"label\":\"Kafka offsets\""));

		HttpResponse<String> completed = client.send(jsonRequest(
				port, "/api/revisits/" + revisitId + "/complete", "PUT", ""),
				HttpResponse.BodyHandlers.ofString());
		assertEquals(200, completed.statusCode());
		assertTrue(completed.body().contains("\"status\":\"DONE\""));
	}

	@Test
	void createsLearningTopicWithLongNotes() throws Exception {
		int port = environment.getRequiredProperty("local.server.port", Integer.class);
		String longNotes = "Kafka concepts, examples, and interview notes. ".repeat(500);
		HttpRequest createRequest = jsonRequest(
				port, "/api/learnings", "POST",
				"{\"topic\":\"Kafka\",\"myNotes\":\"" + longNotes + "\"}");
		HttpClient client = HttpClient.newHttpClient();
		HttpResponse<String> createResponse = client.send(
				createRequest, HttpResponse.BodyHandlers.ofString());

		assertEquals(200, createResponse.statusCode());
		assertTrue(createResponse.body().contains("\"myNotes\":\"" + longNotes + "\""));

		HttpRequest listRequest = HttpRequest.newBuilder()
				.uri(URI.create("http://localhost:" + port + "/api/learnings"))
				.GET()
				.build();
		HttpResponse<String> listResponse = client.send(
				listRequest, HttpResponse.BodyHandlers.ofString());

		assertEquals(200, listResponse.statusCode());
		assertTrue(listResponse.body().contains("\"myNotes\":\"" + longNotes + "\""));
	}

	@Test
	void updatesReturnNotFoundForUnknownRecords() throws Exception {
		int port = environment.getRequiredProperty("local.server.port", Integer.class);
		HttpClient client = HttpClient.newHttpClient();
		long missingId = Long.MAX_VALUE;

		assertEquals(404, client.send(jsonRequest(
				port, "/api/jobs/" + missingId, "PUT", "{\"company\":\"Missing\"}"),
				HttpResponse.BodyHandlers.ofString()).statusCode());
		assertEquals(404, client.send(jsonRequest(
				port, "/api/interview-feedback/" + missingId, "PUT", "{}"),
				HttpResponse.BodyHandlers.ofString()).statusCode());
		assertEquals(404, client.send(jsonRequest(
				port, "/api/learnings/" + missingId, "PUT", "{}"),
				HttpResponse.BodyHandlers.ofString()).statusCode());
	}

	private HttpRequest jsonRequest(int port, String path, String method, String body) {
		return HttpRequest.newBuilder()
				.uri(URI.create("http://localhost:" + port + path))
				.header("Content-Type", "application/json")
				.method(method, HttpRequest.BodyPublishers.ofString(body))
				.build();
	}

	private HttpRequest multipartRequest(
			int port, String path, String fileName, String contentType, byte[] fileBytes) throws Exception {
		String boundary = "LifeOsBoundary";
		ByteArrayOutputStream body = new ByteArrayOutputStream();
		body.write(("--" + boundary + "\r\n"
				+ "Content-Disposition: form-data; name=\"file\"; filename=\"" + fileName + "\"\r\n"
				+ "Content-Type: " + contentType + "\r\n\r\n").getBytes(StandardCharsets.UTF_8));
		body.write(fileBytes);
		body.write(("\r\n--" + boundary + "--\r\n").getBytes(StandardCharsets.UTF_8));
		return HttpRequest.newBuilder()
				.uri(URI.create("http://localhost:" + port + path))
				.header("Content-Type", "multipart/form-data; boundary=" + boundary)
				.POST(HttpRequest.BodyPublishers.ofByteArray(body.toByteArray()))
				.build();
	}

	private long responseId(String body) {
		Matcher matcher = Pattern.compile("\"id\":(\\d+)").matcher(body);
		if (!matcher.find()) {
			throw new IllegalStateException("Create response did not contain an id.");
		}
		return Long.parseLong(matcher.group(1));
	}
}
