import { atom } from "recoil";
import type {
  InterviewFeedback,
  JobApplication,
  LearningTopic,
  RevisitItem,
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

export const revisitsState = atom<RevisitItem[]>({
  key: "lifeOs/revisits",
  default: [],
});
