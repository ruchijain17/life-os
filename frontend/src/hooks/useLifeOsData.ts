import { useCallback, useEffect, useState } from "react";
import { useRecoilState } from "recoil";
import {
  createInterviewFeedback,
  createJob,
  createLearningTopic,
  getInterviewFeedback,
  getJobs,
  getLearningTopics,
} from "../lib/api";
import {
  interviewFeedbackState,
  jobsState,
  learningTopicsState,
} from "../state";
import type {
  InterviewFeedbackInput,
  JobApplicationInput,
  LearningTopicInput,
} from "../types";

export function useLifeOsData() {
  const [jobs, setJobs] = useRecoilState(jobsState);
  const [interviews, setInterviews] = useRecoilState(interviewFeedbackState);
  const [learnings, setLearnings] = useRecoilState(learningTopicsState);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [nextJobs, nextInterviews, nextLearnings] = await Promise.all([
        getJobs(),
        getInterviewFeedback(),
        getLearningTopics(),
      ]);
      setJobs(nextJobs);
      setInterviews(nextInterviews);
      setLearnings(nextLearnings);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Could not load data from the Life OS API.",
      );
    } finally {
      setLoading(false);
    }
  }, [setInterviews, setJobs, setLearnings]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const addJob = useCallback(
    async (job: JobApplicationInput) => {
      const created = await createJob(job);
      setJobs((current) => [created, ...current]);
    },
    [setJobs],
  );

  const addInterview = useCallback(
    async (interview: InterviewFeedbackInput) => {
      const created = await createInterviewFeedback(interview);
      setInterviews((current) => [created, ...current]);
    },
    [setInterviews],
  );

  const addLearning = useCallback(
    async (topic: LearningTopicInput) => {
      const created = await createLearningTopic(topic);
      setLearnings((current) => [created, ...current]);
    },
    [setLearnings],
  );

  return {
    jobs,
    interviews,
    learnings,
    loading,
    error,
    refresh,
    addJob,
    addInterview,
    addLearning,
  };
}
