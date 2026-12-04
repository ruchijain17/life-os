export interface JobApplication {
  id: number;
  company: string | null;
  portal: string | null;
  location: string | null;
  status: string | null;
  salaryExpected: string | null;
  appliedDate: string | null;
  followUpDate: string | null;
  jobUrl: string | null;
  recruiterName: string | null;
  recruiterPhone: string | null;
  jobDescription: string | null;
  jobDescriptionFileName: string | null;
  notes: string | null;
}

export type JobApplicationInput = Omit<JobApplication, "id" | "jobDescriptionFileName">;

export interface InterviewFeedback {
  id: number;
  company: string | null;
  interviewDate: string | null;
  round: string | null;
  interviewProcess: string | null;
  quickNotes: string | null;
  questionsAsked: string | null;
  whatIMissed: string | null;
  whatILearned: string | null;
  howIFelt: string | null;
  nextAction: string | null;
}

export type InterviewFeedbackInput = Omit<InterviewFeedback, "id">;

export interface LearningTopic {
  id: number;
  topic: string | null;
  category: string | null;
  realLifeExample: string | null;
  myNotes: string | null;
  possibleQuestions: string | null;
  status: string | null;
  learnedDate: string | null;
}

export type LearningTopicInput = Omit<LearningTopic, "id">;

export interface RevisitItem {
  id: number;
  sourceType: "LEARNING" | "INTERVIEW" | "JOB";
  sourceId: number;
  reason: string;
  label: string;
  summary: string | null;
  dueDate: string | null;
  status: "PENDING" | "DONE" | "CANCELLED";
  updatedAt: string;
}

export type EditableEntry =
  | { kind: "job"; data: JobApplication }
  | { kind: "interview"; data: InterviewFeedback }
  | { kind: "learning"; data: LearningTopic };

export type EntryKind = "job" | "interview" | "learning";
export type Page = "overview" | "jobs" | "interviews" | "learnings" | "revisits";

export type EntryDraft =
  | { kind: "job"; data: JobApplicationInput }
  | { kind: "interview"; data: InterviewFeedbackInput }
  | { kind: "learning"; data: LearningTopicInput };
