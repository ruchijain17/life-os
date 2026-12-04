import { EmptyState, LoadingState, SearchBox } from "../components/RecordUi";
import { formatDate } from "../utils/formatters";
import type { InterviewFeedback } from "../types";

interface InterviewsPageProps {
  interviews: InterviewFeedback[];
  totalInterviews: number;
  loading: boolean;
  query: string;
  onQueryChange: (value: string) => void;
  onAdd: () => void;
  onEdit: (item: InterviewFeedback) => void;
}

export default function InterviewsPage({
  interviews,
  totalInterviews,
  loading,
  query,
  onQueryChange,
  onAdd,
  onEdit,
}: InterviewsPageProps) {
  return (
    <section className="records-section">
      <div className="records-toolbar">
        <div><h2>Interview reflections</h2><p>{totalInterviews} {totalInterviews === 1 ? "record" : "records"}</p></div>
        <SearchBox value={query} onChange={onQueryChange} />
      </div>
      {loading ? <LoadingState /> : interviews.length === 0 ? (
        <EmptyState
          title={query ? "No matches found" : "Make each interview count"}
          message={query ? "Try another search term." : "Capture questions, reflections, and the next step after an interview."}
          onAdd={onAdd}
        />
      ) : (
        <div className="records-grid">
          {interviews.map((item) => (
            <article className="record-card" key={item.id}>
              <div className="record-card-top">
                <span className="category-label">INTERVIEW REFLECTION</span>
                <div className="record-card-actions">
                  <span className="date-label">{formatDate(item.interviewDate)}</span>
                  <button
                    className="record-edit-button"
                    type="button"
                    onClick={() => onEdit(item)}
                    aria-label={`Edit interview notes for ${item.company || "untitled company"}`}
                  >
                    Edit
                  </button>
                </div>
              </div>
              <h3>{item.company || "Untitled company"}</h3>
              <p className="record-subtitle">{item.round || "Interview"}{item.howIFelt ? ` · ${item.howIFelt}` : ""}</p>
              {item.interviewProcess && (
                <p className="record-description"><strong>Process:</strong> {item.interviewProcess}</p>
              )}
              {item.quickNotes && (
                <p className="record-description"><strong>Quick notes:</strong> {item.quickNotes}</p>
              )}
              {item.questionsAsked && <p className="record-description"><strong>Questions:</strong> {item.questionsAsked}</p>}
              {item.whatILearned && <p className="record-example"><span>LEARNED</span>{item.whatILearned}</p>}
              {item.nextAction && <div className="next-action"><span>NEXT</span>{item.nextAction}</div>}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
