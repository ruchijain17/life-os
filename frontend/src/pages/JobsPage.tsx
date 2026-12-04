import { Badge, EmptyState, JobPostingLink, LoadingState, SearchBox } from "../components/RecordUi";
import { formatDate } from "../utils/formatters";
import { jobDescriptionDocumentUrl } from "../lib/api";
import type { JobApplication } from "../types";

interface JobsPageProps {
  jobs: JobApplication[];
  totalJobs: number;
  loading: boolean;
  query: string;
  onQueryChange: (value: string) => void;
  onAdd: () => void;
  onEdit: (job: JobApplication) => void;
}

export default function JobsPage({
  jobs,
  totalJobs,
  loading,
  query,
  onQueryChange,
  onAdd,
  onEdit,
}: JobsPageProps) {
  return (
    <section className="records-section">
      <div className="records-toolbar">
        <div><h2>All applications</h2><p>{totalJobs} {totalJobs === 1 ? "record" : "records"}</p></div>
        <SearchBox value={query} onChange={onQueryChange} />
      </div>
      {loading ? <LoadingState /> : jobs.length === 0 ? (
        <EmptyState
          title={query ? "No matches found" : "Start your job search tracker"}
          message={query ? "Try another search term." : "Add an application to keep your next steps in view."}
          onAdd={onAdd}
        />
      ) : (
        <div className="records-grid">
          {jobs.map((job) => (
            <article className="record-card" key={job.id}>
              <div className="record-card-top">
                <div className="company-avatar company-avatar-large">{(job.company || "J").slice(0, 1).toUpperCase()}</div>
                <div className="record-card-actions">
                  <Badge value={job.status} />
                  <button
                    className="record-edit-button"
                    type="button"
                    onClick={() => onEdit(job)}
                    aria-label={`Edit job application for ${job.company || "untitled company"}`}
                  >
                    Edit
                  </button>
                </div>
              </div>
              <h3>{job.company || "Untitled company"}</h3>
              <p className="record-subtitle">{[job.portal, job.location].filter(Boolean).join(" · ") || "No source or location added"}</p>
              <div className="record-divider" />
              <div className="record-meta-grid">
                <span><small>APPLIED</small>{formatDate(job.appliedDate)}</span>
                <span><small>EXPECTED</small>{job.salaryExpected || "Not set"}</span>
              </div>
              {job.followUpDate && (
                <p className="record-subtitle">Follow-up: {formatDate(job.followUpDate)}</p>
              )}
              <JobPostingLink value={job.jobUrl} />
              {(job.recruiterName || job.recruiterPhone) && (
                <p className="record-subtitle">
                  {[job.recruiterName, job.recruiterPhone].filter(Boolean).join(" · ")}
                </p>
              )}
              {job.jobDescriptionFileName && (
                <a
                  className="record-link"
                  href={jobDescriptionDocumentUrl(job.id)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Download JD: {job.jobDescriptionFileName}
                </a>
              )}
              {job.jobDescription && (
                <details>
                  <summary>View job description text</summary>
                  <p className="record-description">{job.jobDescription}</p>
                </details>
              )}
              {job.notes && <p className="record-description">{job.notes}</p>}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
