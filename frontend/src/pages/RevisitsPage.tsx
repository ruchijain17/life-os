import { useState } from "react";
import { Badge, LoadingState } from "../components/RecordUi";
import { formatDate, humanize } from "../utils/formatters";
import type { RevisitItem } from "../types";

interface RevisitsPageProps {
  revisits: RevisitItem[];
  loading: boolean;
  onComplete: (id: number) => Promise<void>;
  onOpenSource: (item: RevisitItem) => void;
}

export default function RevisitsPage({
  revisits,
  loading,
  onComplete,
  onOpenSource,
}: RevisitsPageProps) {
  const [savingId, setSavingId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  async function complete(id: number) {
    setSavingId(id);
    setActionError(null);
    try {
      await onComplete(id);
    } catch (reason) {
      setActionError(reason instanceof Error ? reason.message : "Could not complete this revisit.");
    } finally {
      setSavingId(null);
    }
  }

  if (loading) {
    return <LoadingState />;
  }

  return (
    <section className="records-section">
      {actionError && <p className="form-error" role="alert">{actionError}</p>}
      {revisits.length === 0 ? (
        <div className="empty-state">
          <h3>No revisit items yet</h3>
          <p>Topics marked REVISE or WEAK, interview gaps, and dated job follow-ups will appear here.</p>
        </div>
      ) : (
        <div className="records-grid">
          {revisits.map((item) => (
            <article className="record-card" key={item.id}>
              <div className="record-card-top">
                <div>
                  <p className="eyebrow">{humanize(item.sourceType)} · {humanize(item.reason)}</p>
                  <h3>{item.label}</h3>
                </div>
                <Badge value={item.status} />
              </div>
              {item.summary && <p className="record-description">{item.summary}</p>}
              <div className="record-meta-grid">
                <span><small>DUE</small>{formatDate(item.dueDate)}</span>
                <span><small>SOURCE</small>#{item.sourceId}</span>
              </div>
              <div className="record-card-actions">
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={() => onOpenSource(item)}
                >
                  Open source
                </button>
                {item.status === "PENDING" && (
                  <button
                    className="button button-primary"
                    type="button"
                    onClick={() => void complete(item.id)}
                    disabled={savingId === item.id}
                  >
                    {savingId === item.id ? "Saving..." : "Mark complete"}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
