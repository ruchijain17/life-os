import Icon from "../components/Icon";
import {
  Badge,
  CompactEmpty,
  StatCard,
} from "../components/RecordUi";
import { humanize } from "../utils/formatters";
import type {
  InterviewFeedback,
  JobApplication,
  LearningTopic,
  Page,
} from "../types";

interface OverviewPageProps {
  jobs: JobApplication[];
  interviews: InterviewFeedback[];
  learnings: LearningTopic[];
  pendingReview: number;
  onNavigate: (page: Page) => void;
  onCreate: () => void;
}

export default function OverviewPage({
  jobs,
  interviews,
  learnings,
  pendingReview,
  onNavigate,
  onCreate,
}: OverviewPageProps) {
  return (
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
          <button className="banner-link" type="button" onClick={onCreate}>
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
            <button className="text-button" type="button" onClick={() => onNavigate("jobs")}>View all <span>→</span></button>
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
            <button className="text-button" type="button" onClick={() => onNavigate("learnings")}>View all <span>→</span></button>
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
  );
}
