import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useProject } from '../contexts/ProjectContext';
import { getIncident } from '../lib/api';
import { CheckCircle, ArrowLeft, Activity } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const InvestigationView = () => {
  const { currentProject } = useProject();
  const { id } = useParams<{ id: string }>();

  const { data: incident, isLoading } = useQuery({
    queryKey: ['incident', id],
    queryFn: () => getIncident(id || ''),
    enabled: !!id && !!currentProject?.id,
    refetchInterval: (query: unknown) =>
      (query as { state?: { data?: { status?: string } } })?.state?.data?.status === 'investigating' ? 2000 : false,
  });

  if (isLoading) {
    return <div className="empty-state">Loading investigation...</div>;
  }

  if (!incident) {
    return <div className="empty-state">Investigation not found</div>;
  }

  const reportContent =
    typeof incident.final_report?.report === 'string'
      ? incident.final_report.report
      : 'Investigation in progress...';

  const scorePct =
    incident?.confidence_score !== undefined && incident?.confidence_score !== null
      ? Math.round(incident.confidence_score * 100)
      : 0;

  return (
    <div>
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/incidents" className="tag-chip">
          <ArrowLeft size={14} /> Back to History
        </Link>
      </div>

      <header className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
            <h1 className="page-title" style={{ marginBottom: 0 }}>Investigation #{id?.slice(0, 8)}</h1>
            <span className={`badge ${incident.status === 'completed' ? 'high' : 'medium'}`}>
              {incident.status}
            </span>
          </div>
          <p className="page-subtitle">{incident.description}</p>
        </div>
      </header>

      <div className="investigation-grid" style={{ alignItems: 'start' }}>
        {/* Main Report */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', color: 'var(--accent)' }}>
            <CheckCircle size={20} />
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              AI Synthesized Report
            </h2>
          </div>

          <div className="markdown-body" style={{ color: 'var(--text-primary)', lineHeight: 1.7, fontSize: '0.95rem' }}>
            <ReactMarkdown>{reportContent}</ReactMarkdown>
          </div>
        </div>

        {/* Confidence Sidebar */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <Activity size={18} color="var(--accent-gold)" />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Confidence Breakdown</h3>
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.45rem', marginBottom: '1rem' }}>
            <span
              style={{
                fontSize: '2.75rem',
                fontWeight: 600,
                lineHeight: 1,
                color:
                  (incident?.confidence_score || 0) >= 0.85
                    ? 'var(--status-high)'
                    : (incident?.confidence_score || 0) >= 0.6
                    ? 'var(--status-medium)'
                    : (incident?.confidence_score || 0) > 0
                    ? 'var(--status-low)'
                    : 'var(--status-medium)',
              }}
            >
              {scorePct}
            </span>
            <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>/ 100</span>
          </div>

          <div style={{ width: '100%', height: '8px', borderRadius: '999px', background: 'var(--bg-surface)', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
            <div
              style={{
                width: `${scorePct}%`,
                height: '100%',
                borderRadius: '999px',
                background: 'linear-gradient(90deg, var(--accent-gold), var(--accent))',
                transition: 'width 0.4s ease',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvestigationView;
