import { useCallback, useEffect, useState } from "react";
import { useRecoilState } from "recoil";
import {
  createInterviewFeedback,
  createJob,
  createLearningTopic,
  getInterviewFeedback,
  getJobs,
  getLearningTopics,
  getRevisits,
  completeRevisit as completeRevisitRequest,
  uploadJobDescriptionDocument,
  updateInterviewFeedback,
  updateJob,
  updateLearningTopic,
} from "../lib/api";
import {
  interviewFeedbackState,
  jobsState,
  learningTopicsState,
  revisitsState,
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
  const [revisits, setRevisits] = useRecoilState(revisitsState);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [nextJobs, nextInterviews, nextLearnings, nextRevisits] = await Promise.all([
        getJobs(),
        getInterviewFeedback(),
        getLearningTopics(),
        getRevisits(),
      ]);
      setJobs(nextJobs);
      setInterviews(nextInterviews);
      setLearnings(nextLearnings);
      setRevisits(nextRevisits);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Could not load data from the Life OS API.",
      );
    } finally {
      setLoading(false);
    }
  }, [setInterviews, setJobs, setLearnings, setRevisits]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const addJob = useCallback(
    async (job: JobApplicationInput) => {
      const created = await createJob(job);
      setJobs((current) => [created, ...current]);
      return created.id;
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

  const editJob = useCallback(
    async (id: number, job: JobApplicationInput) => {
      const updated = await updateJob(id, job);
      setJobs((current) => current.map((item) => item.id === id ? updated : item));
    },
    [setJobs],
  );

  const uploadJobDescription = useCallback(
    async (id: number, file: File) => {
      const updated = await uploadJobDescriptionDocument(id, file);
      setJobs((current) => current.map((item) => item.id === id ? updated : item));
    },
    [setJobs],
  );

  const editInterview = useCallback(
    async (id: number, interview: InterviewFeedbackInput) => {
      const updated = await updateInterviewFeedback(id, interview);
      setInterviews((current) => current.map((item) => item.id === id ? updated : item));
    },
    [setInterviews],
  );

  const editLearning = useCallback(
    async (id: number, topic: LearningTopicInput) => {
      const updated = await updateLearningTopic(id, topic);
      setLearnings((current) => current.map((item) => item.id === id ? updated : item));
    },
    [setLearnings],
  );

  const completeRevisit = useCallback(
    async (id: number) => {
      const completed = await completeRevisitRequest(id);
      setRevisits((current) => current.map((item) => item.id === id ? completed : item));
    },
    [setRevisits],
  );

  return {
    jobs,
    interviews,
    learnings,
    revisits,
    loading,
    error,
    refresh,
    addJob,
    addInterview,
    addLearning,
    editJob,
    uploadJobDescription,
    editInterview,
    editLearning,
    completeRevisit,
  };
}
