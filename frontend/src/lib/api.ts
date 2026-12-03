import type {
  InterviewFeedback,
  InterviewFeedbackInput,
  JobApplication,
  JobApplicationInput,
  LearningTopic,
  LearningTopicInput,
} from "../types";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8081"
).replace(/\/+$/, "");

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const headers = new Headers(options?.headers);
  headers.set("Accept", "application/json");

  if (options?.body) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });
  const body = await response.text();

  if (!response.ok) {
    const detail = body ? `: ${body}` : "";
    throw new Error(
      `API request failed (${response.status} ${response.statusText})${detail}`,
    );
  }

  return JSON.parse(body) as T;
}

export function getJobs(): Promise<JobApplication[]> {
  return request("/api/jobs");
}

export function createJob(
  job: JobApplicationInput,
): Promise<JobApplication> {
  return request("/api/jobs", {
    method: "POST",
    body: JSON.stringify(job),
  });
}

export function getInterviewFeedback(): Promise<InterviewFeedback[]> {
  return request("/api/interview-feedback");
}

export function createInterviewFeedback(
  feedback: InterviewFeedbackInput,
): Promise<InterviewFeedback> {
  return request("/api/interview-feedback", {
    method: "POST",
    body: JSON.stringify(feedback),
  });
}

export function getLearningTopics(): Promise<LearningTopic[]> {
  return request("/api/learnings");
}

export function createLearningTopic(
  topic: LearningTopicInput,
): Promise<LearningTopic> {
  return request("/api/learnings", {
    method: "POST",
    body: JSON.stringify(topic),
  });
}
