import type {
  InterviewFeedback,
  InterviewFeedbackInput,
  JobApplication,
  JobApplicationInput,
  LearningTopic,
  LearningTopicInput,
  RevisitItem,
} from "../types";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8081"
).replace(/\/+$/, "");

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const headers = new Headers(options?.headers);
  headers.set("Accept", "application/json");

  if (options?.body && !(options.body instanceof FormData)) {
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

export function updateJob(
  id: number,
  job: JobApplicationInput,
): Promise<JobApplication> {
  return request(`/api/jobs/${id}`, {
    method: "PUT",
    body: JSON.stringify(job),
  });
}

export function uploadJobDescriptionDocument(
  id: number,
  file: File,
): Promise<JobApplication> {
  const formData = new FormData();
  formData.append("file", file);
  return request(`/api/jobs/${id}/job-description-document`, {
    method: "POST",
    body: formData,
  });
}

export function jobDescriptionDocumentUrl(id: number): string {
  return `${API_BASE_URL}/api/jobs/${id}/job-description-document`;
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

export function updateInterviewFeedback(
  id: number,
  feedback: InterviewFeedbackInput,
): Promise<InterviewFeedback> {
  return request(`/api/interview-feedback/${id}`, {
    method: "PUT",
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

export function updateLearningTopic(
  id: number,
  topic: LearningTopicInput,
): Promise<LearningTopic> {
  return request(`/api/learnings/${id}`, {
    method: "PUT",
    body: JSON.stringify(topic),
  });
}

export function getRevisits(): Promise<RevisitItem[]> {
  return request("/api/revisits");
}

export function completeRevisit(id: number): Promise<RevisitItem> {
  return request(`/api/revisits/${id}/complete`, { method: "PUT" });
}
