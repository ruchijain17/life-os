import { atom } from "recoil";
import type {
  InterviewFeedback,
  JobApplication,
  LearningTopic,
} from "./types";

export const jobsState = atom<JobApplication[]>({
  key: "lifeOs/jobs",
  default: [],
});

export const interviewFeedbackState = atom<InterviewFeedback[]>({
  key: "lifeOs/interviewFeedback",
  default: [],
});

export const learningTopicsState = atom<LearningTopic[]>({
  key: "lifeOs/learningTopics",
  default: [],
});
