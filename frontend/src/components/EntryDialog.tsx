import { useState, type FormEvent } from "react";
import type { EntryDraft, EntryKind } from "../types";

interface EntryDialogProps {
  kind: EntryKind | null;
  onClose: () => void;
  onSubmit: (entry: EntryDraft) => Promise<void>;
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
}: {
  label: string;
  name: string;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <textarea name={name} placeholder={placeholder} rows={rows} />
    </label>
  );
}

function SelectField({
  label,
  name,
  options,
}: {
  label: string;
  name: string;
  options: string[];
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <select name={name} defaultValue={options[0]}>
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
  onClose,
  onSubmit,
}: EntryDialogProps) {
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const activeKind = kind;

  if (!activeKind) {
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setSubmitError(null);

    const form = new FormData(event.currentTarget);

    try {
      if (activeKind === "job") {
        await onSubmit({
          kind: activeKind,
          data: {
            company: value(form, "company"),
            portal: optionalValue(form, "portal"),
            location: optionalValue(form, "location"),
            status: value(form, "status"),
            salaryExpected: optionalValue(form, "salaryExpected"),
            appliedDate: optionalValue(form, "appliedDate"),
            jobUrl: optionalValue(form, "jobUrl"),
            notes: optionalValue(form, "notes"),
          },
        });
      } else if (activeKind === "interview") {
        await onSubmit({
          kind: activeKind,
          data: {
            company: value(form, "company"),
            interviewDate: optionalValue(form, "interviewDate"),
            round: optionalValue(form, "round"),
            questionsAsked: optionalValue(form, "questionsAsked"),
            whatIMissed: optionalValue(form, "whatIMissed"),
            whatILearned: optionalValue(form, "whatILearned"),
            howIFelt: optionalValue(form, "howIFelt"),
            nextAction: optionalValue(form, "nextAction"),
          },
        });
      } else {
        await onSubmit({
          kind: "learning",
          data: {
            topic: value(form, "topic"),
            category: value(form, "category"),
            realLifeExample: optionalValue(form, "realLifeExample"),
            myNotes: optionalValue(form, "myNotes"),
            status: value(form, "status"),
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
            <p className="eyebrow">NEW RECORD</p>
            <h2 id="entry-dialog-title">{titles[activeKind]}</h2>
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
                <TextField label="Company" name="company" required placeholder="e.g. Acme" />
                <TextField label="Portal" name="portal" placeholder="LinkedIn, Naukri..." />
                <TextField label="Location" name="location" placeholder="Remote, city..." />
                <SelectField
                  label="Status"
                  name="status"
                  options={["APPLIED", "INTERVIEW", "REJECTED", "OFFER"]}
                />
                <TextField
                  label="Expected salary"
                  name="salaryExpected"
                  placeholder="Optional"
                />
                <TextField
                  label="Applied date"
                  name="appliedDate"
                  type="date"
                  defaultValue={today}
                />
                <TextField
                  label="Job posting link"
                  name="jobUrl"
                  type="url"
                  placeholder="https://..."
                  maxLength={2048}
                />
              </div>
              <TextArea label="Notes" name="notes" placeholder="Recruiter details, follow-up..." />
            </>
          )}

          {activeKind === "interview" && (
            <>
              <div className="form-grid">
                <TextField label="Company" name="company" required placeholder="e.g. Acme" />
                <TextField
                  label="Interview date"
                  name="interviewDate"
                  type="date"
                  defaultValue={today}
                />
                <TextField label="Round" name="round" placeholder="HR, Tech 1..." />
                <TextField label="How did you feel?" name="howIFelt" placeholder="Confident, nervous..." />
              </div>
              <TextArea
                label="Questions asked"
                name="questionsAsked"
                placeholder="Capture the questions in your own words"
              />
              <div className="form-grid">
                <TextArea label="What I missed" name="whatIMissed" />
                <TextArea label="What I learned" name="whatILearned" />
              </div>
              <TextField label="Next action" name="nextAction" placeholder="Revise a topic, follow up..." />
            </>
          )}

          {activeKind === "learning" && (
            <>
              <div className="form-grid">
                <TextField label="Topic" name="topic" required placeholder="e.g. Transactions" />
                <SelectField
                  label="Category"
                  name="category"
                  options={["JAVA", "SPRING", "SQL", "DSA", "AWS", "SYSTEM_DESIGN", "FRONTEND", "AI"]}
                />
                <SelectField
                  label="Status"
                  name="status"
                  options={["LEARNED", "REVISE", "WEAK"]}
                />
                <TextField
                  label="Learned date"
                  name="learnedDate"
                  type="date"
                  defaultValue={today}
                />
              </div>
              <TextArea
                label="Real-life example"
                name="realLifeExample"
                placeholder="Explain it with a practical example"
              />
              <TextArea label="My notes" name="myNotes" placeholder="Write it in your own words" />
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
              {saving ? "Saving..." : "Save record"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
