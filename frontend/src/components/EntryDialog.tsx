import { useState, type FormEvent } from "react";
import type { EditableEntry, EntryDraft, EntryKind } from "../types";
import { jobDescriptionDocumentUrl } from "../lib/api";

interface EntryDialogProps {
  kind: EntryKind | null;
  entry: EditableEntry | null;
  onClose: () => void;
  onSubmit: (entry: EntryDraft) => Promise<number | void>;
  onUpdate: (id: number, entry: EntryDraft) => Promise<void>;
  onUploadJobDescription: (id: number, file: File) => Promise<void>;
}

const titles: Record<EntryKind, string> = {
  job: "Add job application",
  interview: "Add interview notes",
  learning: "Add learning topic",
};

const today = new Date().toISOString().slice(0, 10);

function value(form: FormData, name: string): string {
  return String(form.get(name) ?? "").trim();
}

function optionalValue(form: FormData, name: string): string | null {
  return value(form, name) || null;
}

function TextField({
  label,
  name,
  placeholder,
  required = false,
  type = "text",
  defaultValue,
  maxLength,
}: {
  label: string;
  name: string;
  placeholder?: string;
  required?: boolean;
  type?: string;
  defaultValue?: string;
  maxLength?: number;
}) {
  return (
    <label className="field">
      <span>
        {label}
        {required && <b aria-hidden="true"> *</b>}
      </span>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        defaultValue={defaultValue}
        maxLength={maxLength}
      />
    </label>
  );
}

function TextArea({
  label,
  name,
  placeholder,
  rows = 3,
  defaultValue,
}: {
  label: string;
  name: string;
  placeholder?: string;
  rows?: number;
  defaultValue?: string;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <textarea
        name={name}
        placeholder={placeholder}
        rows={rows}
        defaultValue={defaultValue}
      />
    </label>
  );
}

function SelectField({
  label,
  name,
  options,
  defaultValue,
}: {
  label: string;
  name: string;
  options: string[];
  defaultValue?: string | null;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <select name={name} defaultValue={defaultValue ?? options[0]}>
        {defaultValue === "" && <option value="">Not set</option>}
        {options.map((option) => (
          <option key={option} value={option}>
            {option.replaceAll("_", " ")}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function EntryDialog({
  kind,
  entry,
  onClose,
  onSubmit,
  onUpdate,
  onUploadJobDescription,
}: EntryDialogProps) {
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdJobId, setCreatedJobId] = useState<number | null>(null);
  const activeKind = entry?.kind ?? kind;

  if (!activeKind) {
    return null;
  }

  const job = entry?.kind === "job" ? entry.data : undefined;
  const interview = entry?.kind === "interview" ? entry.data : undefined;
  const learning = entry?.kind === "learning" ? entry.data : undefined;

  async function saveDraft(draft: EntryDraft): Promise<number | null> {
    if (entry) {
      await onUpdate(entry.data.id, draft);
      return entry.kind === "job" ? entry.data.id : null;
    }

    if (draft.kind === "job" && createdJobId !== null) {
      await onUpdate(createdJobId, draft);
      return createdJobId;
    }

    const createdId = await onSubmit(draft);
    if (draft.kind === "job" && typeof createdId === "number") {
      setCreatedJobId(createdId);
      return createdId;
    }
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setSubmitError(null);

    const form = new FormData(event.currentTarget);

    try {
      const selectedDocument = form.get("jobDescriptionDocument");
      if (selectedDocument instanceof File && selectedDocument.size > 10 * 1024 * 1024) {
        throw new Error("Job description files must be 10 MB or smaller.");
      }

      if (activeKind === "job") {
        const jobId = await saveDraft({
          kind: activeKind,
          data: {
            company: value(form, "company"),
            portal: optionalValue(form, "portal"),
            location: optionalValue(form, "location"),
            status: optionalValue(form, "status"),
            salaryExpected: optionalValue(form, "salaryExpected"),
            appliedDate: optionalValue(form, "appliedDate"),
            followUpDate: optionalValue(form, "followUpDate"),
            jobUrl: optionalValue(form, "jobUrl"),
            recruiterName: optionalValue(form, "recruiterName"),
            recruiterPhone: optionalValue(form, "recruiterPhone"),
            jobDescription: optionalValue(form, "jobDescription"),
            notes: optionalValue(form, "notes"),
          },
        });
        if (selectedDocument instanceof File && selectedDocument.size > 0) {
          if (jobId === null) {
            throw new Error("Could not identify the saved job application for this document.");
          }
          await onUploadJobDescription(jobId, selectedDocument);
        }
      } else if (activeKind === "interview") {
        await saveDraft({
          kind: activeKind,
          data: {
            company: value(form, "company"),
            interviewDate: optionalValue(form, "interviewDate"),
            round: optionalValue(form, "round"),
            interviewProcess: optionalValue(form, "interviewProcess"),
            quickNotes: optionalValue(form, "quickNotes"),
            questionsAsked: optionalValue(form, "questionsAsked"),
            whatIMissed: optionalValue(form, "whatIMissed"),
            whatILearned: optionalValue(form, "whatILearned"),
            howIFelt: optionalValue(form, "howIFelt"),
            nextAction: optionalValue(form, "nextAction"),
          },
        });
      } else {
        await saveDraft({
          kind: "learning",
          data: {
            topic: value(form, "topic"),
            category: optionalValue(form, "category"),
            realLifeExample: optionalValue(form, "realLifeExample"),
            myNotes: optionalValue(form, "myNotes"),
            possibleQuestions: optionalValue(form, "possibleQuestions"),
            status: optionalValue(form, "status"),
            learnedDate: optionalValue(form, "learnedDate"),
          },
        });
      }

      onClose();
    } catch (reason) {
      setSubmitError(
        reason instanceof Error ? reason.message : "Could not save this entry.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target && !saving) {
          onClose();
        }
      }}
    >
      <section
        className="entry-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="entry-dialog-title"
      >
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">{entry ? "EDIT RECORD" : "NEW RECORD"}</p>
            <h2 id="entry-dialog-title">
              {entry ? titles[activeKind].replace("Add", "Edit") : titles[activeKind]}
            </h2>
          </div>
          <button
            className="icon-button"
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            disabled={saving}
          >
            ×
          </button>
        </div>

        <form className="entry-form" onSubmit={handleSubmit}>
          {activeKind === "job" && (
            <>
              <div className="form-grid">
                <TextField label="Company" name="company" required placeholder="e.g. Acme" defaultValue={job?.company ?? ""} />
                <TextField label="Portal" name="portal" placeholder="LinkedIn, Naukri..." defaultValue={job?.portal ?? ""} />
                <TextField label="Location" name="location" placeholder="Remote, city..." defaultValue={job?.location ?? ""} />
                <SelectField
                  label="Status"
                  name="status"
                  options={["APPLIED", "INTERVIEW", "REJECTED", "OFFER"]}
                  defaultValue={job ? job.status ?? "" : undefined}
                />
                <TextField
                  label="Expected salary"
                  name="salaryExpected"
                  placeholder="Optional"
                  defaultValue={job?.salaryExpected ?? ""}
                />
                <TextField
                  label="Applied date"
                  name="appliedDate"
                  type="date"
                  defaultValue={job ? job.appliedDate ?? "" : today}
                />
                <TextField
                  label="Follow-up date"
                  name="followUpDate"
                  type="date"
                  placeholder="Optional"
                  defaultValue={job?.followUpDate ?? ""}
                />
                <TextField
                  label="Job posting link"
                  name="jobUrl"
                  type="url"
                  placeholder="https://..."
                  maxLength={2048}
                  defaultValue={job?.jobUrl ?? ""}
                />
                <TextField
                  label="Recruiter name"
                  name="recruiterName"
                  placeholder="Optional"
                  maxLength={255}
                  defaultValue={job?.recruiterName ?? ""}
                />
                <TextField
                  label="Recruiter phone"
                  name="recruiterPhone"
                  type="tel"
                  placeholder="Optional"
                  maxLength={50}
                  defaultValue={job?.recruiterPhone ?? ""}
                />
              </div>
              <TextArea label="Notes" name="notes" placeholder="Recruiter details, follow-up..." defaultValue={job?.notes ?? ""} />
              <TextArea
                label="Job description text"
                name="jobDescription"
                placeholder="Paste the job description here (optional)"
                rows={6}
                defaultValue={job?.jobDescription ?? ""}
              />
              <label className="field">
                <span>Job description document (optional, any format up to 10 MB)</span>
                <input name="jobDescriptionDocument" type="file" />
                {job?.jobDescriptionFileName && (
                  <a
                    className="record-link"
                    href={jobDescriptionDocumentUrl(job.id)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Download current file: {job.jobDescriptionFileName}
                  </a>
                )}
              </label>
            </>
          )}

          {activeKind === "interview" && (
            <>
              <div className="form-grid">
                <TextField label="Company" name="company" required placeholder="e.g. Acme" defaultValue={interview?.company ?? ""} />
                <TextField
                  label="Interview date"
                  name="interviewDate"
                  type="date"
                  defaultValue={interview ? interview.interviewDate ?? "" : today}
                />
                <TextField label="Round" name="round" placeholder="HR, Tech 1..." defaultValue={interview?.round ?? ""} />
                <TextField label="How did you feel?" name="howIFelt" placeholder="Confident, nervous..." defaultValue={interview?.howIFelt ?? ""} />
              </div>
              <TextArea
                label="Interview process"
                name="interviewProcess"
                placeholder="e.g. Recruiter screen → coding round → hiring manager"
                rows={2}
                defaultValue={interview?.interviewProcess ?? ""}
              />
              <TextArea
                label="Quick notes"
                name="quickNotes"
                placeholder="A short summary or anything to remember"
                rows={2}
                defaultValue={interview?.quickNotes ?? ""}
              />
              <TextArea
                label="Questions asked"
                name="questionsAsked"
                placeholder="Capture the questions in your own words"
                defaultValue={interview?.questionsAsked ?? ""}
              />
              <div className="form-grid">
                <TextArea label="What I missed" name="whatIMissed" defaultValue={interview?.whatIMissed ?? ""} />
                <TextArea label="What I learned" name="whatILearned" defaultValue={interview?.whatILearned ?? ""} />
              </div>
              <TextField label="Next action" name="nextAction" placeholder="Revise a topic, follow up..." defaultValue={interview?.nextAction ?? ""} />
            </>
          )}

          {activeKind === "learning" && (
            <>
              <div className="form-grid">
                <TextField label="Topic" name="topic" required placeholder="e.g. Transactions" defaultValue={learning?.topic ?? ""} />
                <SelectField
                  label="Category"
                  name="category"
                  options={["JAVA", "SPRING", "SQL", "DSA", "AWS", "SYSTEM_DESIGN", "FRONTEND", "AI"]}
                  defaultValue={learning ? learning.category ?? "" : undefined}
                />
                <SelectField
                  label="Status"
                  name="status"
                  options={["LEARNED", "REVISE", "WEAK"]}
                  defaultValue={learning ? learning.status ?? "" : undefined}
                />
                <TextField
                  label="Learned date"
                  name="learnedDate"
                  type="date"
                  defaultValue={learning ? learning.learnedDate ?? "" : today}
                />
              </div>
              <TextArea
                label="Real-life example"
                name="realLifeExample"
                placeholder="Explain it with a practical example"
                defaultValue={learning?.realLifeExample ?? ""}
              />
              <TextArea label="My notes" name="myNotes" placeholder="Write it in your own words" defaultValue={learning?.myNotes ?? ""} />
              <TextArea
                label="Possible questions"
                name="possibleQuestions"
                placeholder="What questions can be asked about this topic?"
                rows={5}
                defaultValue={learning?.possibleQuestions ?? ""}
              />
            </>
          )}

          {submitError && (
            <p className="form-error" role="alert">
              {submitError}
            </p>
          )}

          <div className="dialog-actions">
            <button className="button button-secondary" type="button" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button className="button button-primary" type="submit" disabled={saving}>
              {saving ? "Saving..." : entry ? "Save changes" : "Save record"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
