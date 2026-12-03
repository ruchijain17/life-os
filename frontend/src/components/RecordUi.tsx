import Icon, { type IconName } from "./Icon";
import { humanize } from "../utils/formatters";
import { safeHttpUrl } from "../utils/urls";

export function Badge({ value }: { value: string | null }) {
  const tone = (value ?? "default").toLowerCase().replaceAll("_", "-");
  return <span className={`badge badge-${tone}`}>{humanize(value)}</span>;
}

export function JobPostingLink({ value }: { value: string | null }) {
  if (!value) {
    return null;
  }

  const href = safeHttpUrl(value);

  if (!href) {
    return <p className="invalid-link" role="note">Saved job link is not a valid HTTP(S) URL.</p>;
  }

  return (
    <a className="record-link" href={href} target="_blank" rel="noopener noreferrer">
      Open job posting <span aria-hidden="true">↗</span>
    </a>
  );
}

export function EmptyState({
  title,
  message,
  onAdd,
}: {
  title: string;
  message: string;
  onAdd: () => void;
}) {
  return (
    <div className="empty-state">
      <div className="empty-mark"><Icon name="plus" size={22} /></div>
      <h3>{title}</h3>
      <p>{message}</p>
      <button className="button button-secondary" type="button" onClick={onAdd}>
        Add your first record
      </button>
    </div>
  );
}

export function SearchBox({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="search-box">
      <Icon name="search" size={17} />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search records"
        aria-label="Search records"
      />
    </label>
  );
}

export function StatCard({
  label,
  value,
  detail,
  icon,
  color,
}: {
  label: string;
  value: number;
  detail: string;
  icon: IconName;
  color: string;
}) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${color}`}><Icon name={icon} size={19} /></div>
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
      <span className="stat-detail">{detail}</span>
    </article>
  );
}

export function CompactEmpty({ text }: { text: string }) {
  return <div className="compact-empty"><span className="empty-sparkle">✦</span><p>{text}</p></div>;
}

export function LoadingState() {
  return <div className="loading-state"><span className="spinner" />Loading records from your API...</div>;
}
