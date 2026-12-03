import { Badge, EmptyState, LoadingState, SearchBox } from "../components/RecordUi";
import { formatDate, humanize } from "../utils/formatters";
import type { LearningTopic } from "../types";

interface LearningsPageProps {
  learnings: LearningTopic[];
  totalLearnings: number;
  pendingReview: number;
  loading: boolean;
  query: string;
  onQueryChange: (value: string) => void;
  onAdd: () => void;
}

function LearningCard({ topic }: { topic: LearningTopic }) {
  return (
    <article className="record-card learning-card">
      <div className="record-card-top">
        <span className="category-label">{humanize(topic.category)}</span>
        <Badge value={topic.status} />
      </div>
      <h3>{topic.topic || "Untitled topic"}</h3>
      <p className="record-description">{topic.myNotes || topic.realLifeExample || "No notes added yet."}</p>
      {topic.realLifeExample && topic.myNotes && (
        <p className="record-example"><span>EXAMPLE</span>{topic.realLifeExample}</p>
      )}
      <div className="record-meta"><span>{formatDate(topic.learnedDate)}</span></div>
    </article>
  );
}

export default function LearningsPage({
  learnings,
  totalLearnings,
  pendingReview,
  loading,
  query,
  onQueryChange,
  onAdd,
}: LearningsPageProps) {
  return (
    <section className="records-section">
      <div className="records-toolbar">
        <div><h2>Your knowledge base</h2><p>{totalLearnings} {totalLearnings === 1 ? "topic" : "topics"} · {pendingReview} to revisit</p></div>
        <SearchBox value={query} onChange={onQueryChange} />
      </div>
      {loading ? <LoadingState /> : learnings.length === 0 ? (
        <EmptyState
          title={query ? "No matches found" : "Start your learning log"}
          message={query ? "Try another search term." : "Save a useful idea, explain it in your own words, and revisit it later."}
          onAdd={onAdd}
        />
      ) : (
        <div className="records-grid">
          {learnings.map((topic) => <LearningCard key={topic.id} topic={topic} />)}
        </div>
      )}
    </section>
  );
}
