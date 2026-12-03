import { useMemo, useState } from "react";
import EntryDialog from "./components/EntryDialog";
import { useLifeOsData } from "./hooks/useLifeOsData";
import type { EntryDraft, EntryKind, LearningTopic } from "./types";

type Page = "overview" | "jobs" | "interviews" | "learnings";
type IconName = "overview" | "jobs" | "interviews" | "learnings" | "plus" | "refresh" | "search";

const navigation: { id: Page; label: string; icon: IconName }[] = [
  { id: "overview", label: "Overview", icon: "overview" },
  { id: "jobs", label: "Job search", icon: "jobs" },
  { id: "interviews", label: "Interview notes", icon: "interviews" },
  { id: "learnings", label: "Learning tracker", icon: "learnings" },
];

const pageTitles: Record<Page, { eyebrow: string; title: string; subtitle: string }> = {
  overview: {
    eyebrow: "YOUR PERSONAL WORKSPACE",
    title: "Make room for progress.",
    subtitle: "Your job search, interview reflections, and learning - together in one place.",
  },
  jobs: {
    eyebrow: "CAREER",
    title: "Job search",
    subtitle: "Keep every application and follow-up easy to find.",
  },
  interviews: {
    eyebrow: "REFLECT & GROW",
    title: "Interview notes",
    subtitle: "Turn every conversation into a useful next step.",
  },
  learnings: {
    eyebrow: "KEEP GETTING BETTER",
    title: "Learning tracker",
    subtitle: "Capture what you learned and what deserves another look.",
  },
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (name) {
    case "overview":
      return <svg {...common}><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>;
    case "jobs":
      return <svg {...common}><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" /></svg>;
    case "interviews":
      return <svg {...common}><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6a7.5 7.5 0 1 1 17-3.5Z" /><path d="M8 11h8M8 14h5" /></svg>;
    case "learnings":
      return <svg {...common}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Z" /><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8M8 10h6" /></svg>;
    case "plus":
      return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
    case "refresh":
      return <svg {...common}><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.5 9A7 7 0 0 1 18 6l2 2M4 16l2 2a7 7 0 0 0 12.5-3" /></svg>;
    case "search":
      return <svg {...common}><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></svg>;
  }
}

function formatDate(date: string | null): string {
  if (!date) {
    return "No date";
  }

  const parsed = new Date(`${date}T00:00:00`);
  return Number.isNaN(parsed.valueOf())
    ? date
    : new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(parsed);
}

function humanize(value: string | null): string {
  return value ? value.replaceAll("_", " ").toLowerCase().replace(/^\w/, (letter) => letter.toUpperCase()) : "Not set";
}

function safeHttpUrl(value: string | null): string | null {
  if (!value) {
    return null;
  }

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

function Badge({ value }: { value: string | null }) {
  const tone = (value ?? "default").toLowerCase().replaceAll("_", "-");
  return <span className={`badge badge-${tone}`}>{humanize(value)}</span>;
}

function JobPostingLink({ value }: { value: string | null }) {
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

function EmptyState({ title, message, onAdd }: { title: string; message: string; onAdd: () => void }) {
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

function SearchBox({ value, onChange }: { value: string; onChange: (value: string) => void }) {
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

export default function App() {
  const {
    jobs,
    interviews,
    learnings,
    loading,
    error,
    refresh,
    addJob,
    addInterview,
    addLearning,
  } = useLifeOsData();
  const [page, setPage] = useState<Page>("overview");
  const [query, setQuery] = useState("");
  const [entryKind, setEntryKind] = useState<EntryKind | null>(null);
  const [showChooser, setShowChooser] = useState(false);

  const pageInfo = pageTitles[page];
  const pendingReview = learnings.filter((topic) =>
    ["REVISE", "WEAK"].includes((topic.status ?? "").toUpperCase()),
  ).length;
  const filteredJobs = useMemo(
    () => jobs.filter((job) => `${job.company ?? ""} ${job.status ?? ""} ${job.location ?? ""}`.toLowerCase().includes(query.toLowerCase())),
    [jobs, query],
  );
  const filteredInterviews = useMemo(
    () => interviews.filter((item) => `${item.company ?? ""} ${item.round ?? ""} ${item.questionsAsked ?? ""}`.toLowerCase().includes(query.toLowerCase())),
    [interviews, query],
  );
  const filteredLearnings = useMemo(
    () => learnings.filter((item) => `${item.topic ?? ""} ${item.category ?? ""} ${item.status ?? ""}`.toLowerCase().includes(query.toLowerCase())),
    [learnings, query],
  );

  async function handleCreate(entry: EntryDraft) {
    if (entry.kind === "job") {
      await addJob(entry.data);
    } else if (entry.kind === "interview") {
      await addInterview(entry.data);
    } else {
      await addLearning(entry.data);
    }
  }

  function openCreate() {
    const pageKinds: Partial<Record<Page, EntryKind>> = {
      jobs: "job",
      interviews: "interview",
      learnings: "learning",
    };
    const kind = pageKinds[page];

    if (kind) {
      setEntryKind(kind);
    } else {
      setShowChooser((open) => !open);
    }
  }

  function chooseEntry(kind: EntryKind) {
    setShowChooser(false);
    setEntryKind(kind);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setPage("overview"); }}>
          <span className="brand-mark">lo</span>
          <span className="brand-name">life<span>/</span>os</span>
        </a>

        <div className="workspace-label">WORKSPACE</div>
        <nav className="primary-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <button
              className={`nav-item ${page === item.id ? "active" : ""}`}
              key={item.id}
              type="button"
              onClick={() => { setPage(item.id); setQuery(""); }}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
              {item.id === "jobs" && jobs.length > 0 && <span className="nav-count">{jobs.length}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <span className="note-icon">✦</span>
            <p>Progress is built one thoughtful step at a time.</p>
          </div>
          <div className="profile-row">
            <div className="profile-avatar">L</div>
            <div><strong>My workspace</strong><span>Personal space</span></div>
            <span className="profile-menu">•••</span>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>{pageInfo.title}</strong></div>
          <div className="topbar-actions">
            <span className={`connection-status ${error ? "offline" : loading ? "syncing" : ""}`}>
              <span className="status-dot" />
              {error ? "API issue" : loading ? "Syncing" : "API connected"}
            </span>
            <button className="icon-button refresh-button" type="button" onClick={() => void refresh()} aria-label="Refresh data" title="Refresh data">
              <Icon name="refresh" size={17} />
            </button>
            <button className="button button-primary top-add" type="button" onClick={openCreate}>
              <Icon name="plus" size={17} />
              <span>New entry</span>
            </button>
          </div>
        </header>

        <div className="page-content">
          <section className="page-heading">
            <div>
              <p className="eyebrow">{pageInfo.eyebrow}</p>
              <h1>{pageInfo.title}</h1>
              <p className="page-subtitle">{pageInfo.subtitle}</p>
            </div>
            {page !== "overview" && (
              <button className="button button-primary page-add" type="button" onClick={openCreate}>
                <Icon name="plus" size={17} />
                Add {page === "jobs" ? "application" : page === "interviews" ? "notes" : "topic"}
              </button>
            )}
          </section>

          {showChooser && (
            <div className="add-chooser" role="group" aria-label="Choose a record type">
              <span className="chooser-label">CREATE A NEW</span>
              <button type="button" onClick={() => chooseEntry("job")}><Icon name="jobs" />Job application</button>
              <button type="button" onClick={() => chooseEntry("interview")}><Icon name="interviews" />Interview notes</button>
              <button type="button" onClick={() => chooseEntry("learning")}><Icon name="learnings" />Learning topic</button>
            </div>
          )}

          {error && (
            <div className="alert-banner" role="alert">
              <div><strong>Couldn’t load the API data.</strong><span>{error}</span></div>
              <button className="button button-secondary" type="button" onClick={() => void refresh()}>Try again</button>
            </div>
          )}

          {page === "overview" && (
            <>
              <section className="stats-grid" aria-label="Workspace statistics">
                <StatCard label="Applications" value={jobs.length} detail="tracked in your job search" icon="jobs" color="blue" />
                <StatCard label="Interview notes" value={interviews.length} detail="conversations captured" icon="interviews" color="violet" />
                <StatCard label="Learning topics" value={learnings.length} detail="ideas in your knowledge base" icon="learnings" color="green" />
                <StatCard label="To revisit" value={pendingReview} detail="topics marked revise or weak" icon="refresh" color="amber" />
              </section>

              <section className="overview-banner">
                <div className="banner-copy">
                  <span className="banner-kicker">A LITTLE PROGRESS ADDS UP</span>
                  <h2>Build a life you’re proud of,<br />one step at a time.</h2>
                  <p>Capture your next application, reflect on an interview, or save something you learned today.</p>
                  <button className="banner-link" type="button" onClick={() => setShowChooser(true)}>
                    Add a new entry <span aria-hidden="true">→</span>
                  </button>
                </div>
                <div className="banner-art" aria-hidden="true">
                  <div className="art-ring art-ring-one" />
                  <div className="art-ring art-ring-two" />
                  <div className="art-orbit"><span>✦</span></div>
                  <div className="art-dot art-dot-one" />
                  <div className="art-dot art-dot-two" />
                  <div className="art-dot art-dot-three" />
                </div>
              </section>

              <section className="overview-lower">
                <div className="content-card">
                  <div className="card-heading">
                    <div><p className="eyebrow">RECENT ACTIVITY</p><h2>Job applications</h2></div>
                    <button className="text-button" type="button" onClick={() => setPage("jobs")}>View all <span>→</span></button>
                  </div>
                  {jobs.length === 0 ? (
                    <CompactEmpty text="Your applications will show up here." />
                  ) : (
                    <div className="compact-list">
                      {jobs.slice(0, 4).map((job) => (
                        <div className="compact-row" key={job.id}>
                          <div className="company-avatar">{(job.company || "J").slice(0, 1).toUpperCase()}</div>
                          <div className="compact-main"><strong>{job.company || "Untitled company"}</strong><span>{job.portal || "Job application"}</span></div>
                          <Badge value={job.status} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="content-card">
                  <div className="card-heading">
                    <div><p className="eyebrow">KEEP LEARNING</p><h2>Learning tracker</h2></div>
                    <button className="text-button" type="button" onClick={() => setPage("learnings")}>View all <span>→</span></button>
                  </div>
                  {learnings.length === 0 ? (
                    <CompactEmpty text="Save a topic you want to remember." />
                  ) : (
                    <div className="learning-preview-list">
                      {learnings.slice(0, 3).map((topic) => (
                        <div className="learning-preview" key={topic.id}>
                          <div className="learning-bullet"><Icon name="learnings" size={16} /></div>
                          <div><strong>{topic.topic || "Untitled topic"}</strong><span>{humanize(topic.category)}</span></div>
                          <Badge value={topic.status} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            </>
          )}

          {page === "jobs" && (
            <section className="records-section">
              <div className="records-toolbar">
                <div><h2>All applications</h2><p>{jobs.length} {jobs.length === 1 ? "record" : "records"}</p></div>
                <SearchBox value={query} onChange={setQuery} />
              </div>
              {loading ? <LoadingState /> : filteredJobs.length === 0 ? (
                <EmptyState title={query ? "No matches found" : "Start your job search tracker"} message={query ? "Try another search term." : "Add an application to keep your next steps in view."} onAdd={() => setEntryKind("job")} />
              ) : (
                <div className="records-grid">
                  {filteredJobs.map((job) => (
                    <article className="record-card" key={job.id}>
                      <div className="record-card-top">
                        <div className="company-avatar company-avatar-large">{(job.company || "J").slice(0, 1).toUpperCase()}</div>
                        <Badge value={job.status} />
                      </div>
                      <h3>{job.company || "Untitled company"}</h3>
                      <p className="record-subtitle">{[job.portal, job.location].filter(Boolean).join(" · ") || "No source or location added"}</p>
                      <div className="record-divider" />
                      <div className="record-meta-grid">
                        <span><small>APPLIED</small>{formatDate(job.appliedDate)}</span>
                        <span><small>EXPECTED</small>{job.salaryExpected || "Not set"}</span>
                      </div>
                      <JobPostingLink value={job.jobUrl} />
                      {job.notes && <p className="record-description">{job.notes}</p>}
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {page === "interviews" && (
            <section className="records-section">
              <div className="records-toolbar">
                <div><h2>Interview reflections</h2><p>{interviews.length} {interviews.length === 1 ? "record" : "records"}</p></div>
                <SearchBox value={query} onChange={setQuery} />
              </div>
              {loading ? <LoadingState /> : filteredInterviews.length === 0 ? (
                <EmptyState title={query ? "No matches found" : "Make each interview count"} message={query ? "Try another search term." : "Capture questions, reflections, and the next step after an interview."} onAdd={() => setEntryKind("interview")} />
              ) : (
                <div className="records-grid">
                  {filteredInterviews.map((item) => (
                    <article className="record-card" key={item.id}>
                      <div className="record-card-top"><span className="category-label">INTERVIEW REFLECTION</span><span className="date-label">{formatDate(item.interviewDate)}</span></div>
                      <h3>{item.company || "Untitled company"}</h3>
                      <p className="record-subtitle">{item.round || "Interview"}{item.howIFelt ? ` · ${item.howIFelt}` : ""}</p>
                      {item.questionsAsked && <p className="record-description"><strong>Questions:</strong> {item.questionsAsked}</p>}
                      {item.whatILearned && <p className="record-example"><span>LEARNED</span>{item.whatILearned}</p>}
                      {item.nextAction && <div className="next-action"><span>NEXT</span>{item.nextAction}</div>}
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {page === "learnings" && (
            <section className="records-section">
              <div className="records-toolbar">
                <div><h2>Your knowledge base</h2><p>{learnings.length} {learnings.length === 1 ? "topic" : "topics"} · {pendingReview} to revisit</p></div>
                <SearchBox value={query} onChange={setQuery} />
              </div>
              {loading ? <LoadingState /> : filteredLearnings.length === 0 ? (
                <EmptyState title={query ? "No matches found" : "Start your learning log"} message={query ? "Try another search term." : "Save a useful idea, explain it in your own words, and revisit it later."} onAdd={() => setEntryKind("learning")} />
              ) : (
                <div className="records-grid">
                  {filteredLearnings.map((topic) => <LearningCard key={topic.id} topic={topic} />)}
                </div>
              )}
            </section>
          )}

          <footer className="page-footer"><span>Life OS</span><span>Make progress visible.</span></footer>
        </div>
      </main>

      <EntryDialog
        kind={entryKind}
        onClose={() => setEntryKind(null)}
        onSubmit={handleCreate}
      />
    </div>
  );
}

function StatCard({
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

function CompactEmpty({ text }: { text: string }) {
  return <div className="compact-empty"><span className="empty-sparkle">✦</span><p>{text}</p></div>;
}

function LoadingState() {
  return <div className="loading-state"><span className="spinner" />Loading records from your API...</div>;
}
