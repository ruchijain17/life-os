export interface JobApplication {
  id: number;
  company: string | null;
  portal: string | null;
  location: string | null;
  status: string | null;
  salaryExpected: string | null;
  appliedDate: string | null;
  jobUrl: string | null;
  notes: string | null;
}

export type JobApplicationInput = Omit<JobApplication, "id">;

export interface InterviewFeedback {
  id: number;
  company: string | null;
  interviewDate: string | null;
  round: string | null;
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
  status: string | null;
  learnedDate: string | null;
}

export type LearningTopicInput = Omit<LearningTopic, "id">;

export type EntryKind = "job" | "interview" | "learning";
export type Page = "overview" | "jobs" | "interviews" | "learnings";

export type EntryDraft =
  | { kind: "job"; data: JobApplicationInput }
  | { kind: "interview"; data: InterviewFeedbackInput }
  | { kind: "learning"; data: LearningTopicInput };
