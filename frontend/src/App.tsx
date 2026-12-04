import { useMemo, useState } from "react";
import EntryDialog from "./components/EntryDialog";
import Icon, { type IconName } from "./components/Icon";
import InterviewsPage from "./pages/InterviewsPage";
import JobsPage from "./pages/JobsPage";
import LearningsPage from "./pages/LearningsPage";
import OverviewPage from "./pages/OverviewPage";
import RevisitsPage from "./pages/RevisitsPage";
import { useLifeOsData } from "./hooks/useLifeOsData";
import type { EditableEntry, EntryDraft, EntryKind, Page, RevisitItem } from "./types";

const navigation: { id: Page; label: string; icon: IconName }[] = [
  { id: "overview", label: "Overview", icon: "overview" },
  { id: "jobs", label: "Job search", icon: "jobs" },
  { id: "interviews", label: "Interview notes", icon: "interviews" },
  { id: "learnings", label: "Learning tracker", icon: "learnings" },
  { id: "revisits", label: "Revisit", icon: "revisits" },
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
  revisits: {
    eyebrow: "REVIEW & FOLLOW THROUGH",
    title: "Revisit",
    subtitle: "Return to learning gaps, interview reflections, and dated job follow-ups.",
  },
};

const entryForPage: Partial<Record<Page, EntryKind>> = {
  jobs: "job",
  interviews: "interview",
  learnings: "learning",
};

export default function App() {
  const {
    jobs,
    interviews,
    learnings,
    revisits,
    loading,
    error,
    refresh,
    addJob,
    addInterview,
    addLearning,
    editJob,
    uploadJobDescription,
    editInterview,
    editLearning,
    completeRevisit,
  } = useLifeOsData();
  const [page, setPage] = useState<Page>("overview");
  const [query, setQuery] = useState("");
  const [entryKind, setEntryKind] = useState<EntryKind | null>(null);
  const [editingEntry, setEditingEntry] = useState<EditableEntry | null>(null);
  const [showChooser, setShowChooser] = useState(false);

  const pageInfo = pageTitles[page];
  const pendingReview = learnings.filter((topic) =>
    ["REVISE", "WEAK"].includes((topic.status ?? "").toUpperCase()),
  ).length;
  const searchTerm = query.trim().toLowerCase();
  const filteredJobs = useMemo(
    () => jobs.filter((job) =>
      `${job.company ?? ""} ${job.status ?? ""} ${job.location ?? ""} ${job.recruiterName ?? ""} ${job.recruiterPhone ?? ""}`
        .toLowerCase()
        .includes(searchTerm),
    ),
    [jobs, searchTerm],
  );
  const filteredInterviews = useMemo(
    () => interviews.filter((item) =>
      `${item.company ?? ""} ${item.round ?? ""} ${item.questionsAsked ?? ""}`
        .toLowerCase()
        .includes(searchTerm),
    ),
    [interviews, searchTerm],
  );
  const filteredLearnings = useMemo(
    () => learnings.filter((item) =>
      `${item.topic ?? ""} ${item.category ?? ""} ${item.status ?? ""} ${item.possibleQuestions ?? ""}`
        .toLowerCase()
        .includes(searchTerm),
    ),
    [learnings, searchTerm],
  );

  async function handleCreate(entry: EntryDraft) {
    if (entry.kind === "job") {
      return addJob(entry.data);
    } else if (entry.kind === "interview") {
      await addInterview(entry.data);
    } else {
      await addLearning(entry.data);
    }
  }

  async function handleUpdate(id: number, entry: EntryDraft) {
    if (entry.kind === "job") {
      await editJob(id, entry.data);
    } else if (entry.kind === "interview") {
      await editInterview(id, entry.data);
    } else {
      await editLearning(id, entry.data);
    }
  }

  function openCreate() {
    setEditingEntry(null);
    const kind = entryForPage[page];

    if (kind) {
      setEntryKind(kind);
    } else {
      setShowChooser((open) => !open);
    }
  }

  function chooseEntry(kind: EntryKind) {
    setShowChooser(false);
    setEditingEntry(null);
    setEntryKind(kind);
  }

  function openEdit(entry: EditableEntry) {
    setEntryKind(null);
    setEditingEntry(entry);
  }

  function closeEntryDialog() {
    setEntryKind(null);
    setEditingEntry(null);
  }

  function navigate(nextPage: Page) {
    setPage(nextPage);
    setQuery("");
    setShowChooser(false);
  }

  function openRevisitSource(item: RevisitItem) {
    if (item.sourceType === "LEARNING") {
      const source = learnings.find((topic) => topic.id === item.sourceId);
      if (source) {
        setPage("learnings");
        setEntryKind(null);
        setEditingEntry({ kind: "learning", data: source });
      }
    } else if (item.sourceType === "INTERVIEW") {
      const source = interviews.find((feedback) => feedback.id === item.sourceId);
      if (source) {
        setPage("interviews");
        setEntryKind(null);
        setEditingEntry({ kind: "interview", data: source });
      }
    } else {
      const source = jobs.find((job) => job.id === item.sourceId);
      if (source) {
        setPage("jobs");
        setEntryKind(null);
        setEditingEntry({ kind: "job", data: source });
      }
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a
          className="brand"
          href="#"
          onClick={(event) => {
            event.preventDefault();
            navigate("overview");
          }}
        >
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
              onClick={() => navigate(item.id)}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
              {item.id === "jobs" && jobs.length > 0 && (
                <span className="nav-count">{jobs.length}</span>
              )}
              {item.id === "revisits" && revisits.filter((revisit) => revisit.status === "PENDING").length > 0 && (
                <span className="nav-count">
                  {revisits.filter((revisit) => revisit.status === "PENDING").length}
                </span>
              )}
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
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="crumb-slash">/</span>
            <strong>{pageInfo.title}</strong>
          </div>
          <div className="topbar-actions">
            <span className={`connection-status ${error ? "offline" : loading ? "syncing" : ""}`}>
              <span className="status-dot" />
              {error ? "API issue" : loading ? "Syncing" : "API connected"}
            </span>
            <button
              className="icon-button refresh-button"
              type="button"
              onClick={() => void refresh()}
              aria-label="Refresh data"
              title="Refresh data"
            >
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
            {page !== "overview" && page !== "revisits" && (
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
            <OverviewPage
              jobs={jobs}
              interviews={interviews}
              learnings={learnings}
              pendingReview={pendingReview}
              onNavigate={navigate}
              onCreate={() => setShowChooser(true)}
            />
          )}
          {page === "jobs" && (
            <JobsPage
              jobs={filteredJobs}
              totalJobs={jobs.length}
              loading={loading}
              query={query}
              onQueryChange={setQuery}
              onAdd={() => setEntryKind("job")}
              onEdit={(job) => openEdit({ kind: "job", data: job })}
            />
          )}
          {page === "interviews" && (
            <InterviewsPage
              interviews={filteredInterviews}
              totalInterviews={interviews.length}
              loading={loading}
              query={query}
              onQueryChange={setQuery}
              onAdd={() => setEntryKind("interview")}
              onEdit={(item) => openEdit({ kind: "interview", data: item })}
            />
          )}
          {page === "learnings" && (
            <LearningsPage
              learnings={filteredLearnings}
              totalLearnings={learnings.length}
              pendingReview={pendingReview}
              loading={loading}
              query={query}
              onQueryChange={setQuery}
              onAdd={() => setEntryKind("learning")}
              onEdit={(topic) => openEdit({ kind: "learning", data: topic })}
            />
          )}
          {page === "revisits" && (
            <RevisitsPage
              revisits={revisits}
              loading={loading}
              onComplete={completeRevisit}
              onOpenSource={openRevisitSource}
            />
          )}

          <footer className="page-footer"><span>Life OS</span><span>Make progress visible.</span></footer>
        </div>
      </main>

      <EntryDialog
        key={editingEntry ? `${editingEntry.kind}-${editingEntry.data.id}` : `new-${entryKind ?? "none"}`}
        kind={editingEntry?.kind ?? entryKind}
        entry={editingEntry}
        onClose={closeEntryDialog}
        onSubmit={handleCreate}
        onUpdate={handleUpdate}
        onUploadJobDescription={uploadJobDescription}
      />
    </div>
  );
}
