import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useProject } from '../contexts/ProjectContext';
import { getIncidents, getDashboardStats, createIncident } from '../lib/api';
import {
  AlertCircle,
  CheckCircle,
  Database,
  Activity,
  Sparkles,
  SlidersHorizontal,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import type { Incident, DashboardStats } from '../lib/types';

const QUICK_PROMPTS = [
  {
    label: '500 Errors in Checkout API',
    title: '500 Errors in Checkout API',
    description: 'Checkout API started returning 500 errors after today\'s deployment. Users are reporting timeouts across checkout-service.',
  },
  {
    label: 'DB Connection Pool Exhausted',
    title: 'Database Connection Pool Exhaustion',
    description: 'Application logs show connection pool timeouts against PostgreSQL over the last 30 minutes.',
  },
  {
    label: 'Auth Token Validation Failures',
    title: 'Auth Token Validation Failures',
    description: 'Users are receiving 401 Unauthorized responses intermittently on /auth/me and protected endpoints.',
  },
  {
    label: 'Payment Webhook Delays',
    title: 'Payment Webhook Processing Delays',
    description: 'Stripe/Razorpay webhook events are failing or taking longer than expected to reconcile orders.',
  },
];

const Dashboard = () => {
  const { currentProject } = useProject();
  const navigate = useNavigate();

  const [promptDesc, setPromptDesc] = useState('');
  const [promptTitle, setPromptTitle] = useState('');
  const [showOptions, setShowOptions] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createErr, setCreateErr] = useState<string | null>(null);

  const { data: stats, isLoading: statsLoading, isError: statsError } = useQuery({
    queryKey: ['dashboard-stats', currentProject?.id],
    enabled: !!currentProject?.id,
    queryFn: getDashboardStats,
    refetchInterval: (query) => {
      const data = query.state.data as DashboardStats | undefined;
      if (!data) return 5000;
      return data.active > 0 ? 5000 : false;
    },
  });

  const { data: allIncidents = [], isLoading, isError: incidentsError } = useQuery({
    queryKey: ['incidents', currentProject?.id],
    enabled: !!currentProject?.id,
    queryFn: getIncidents,
    refetchInterval: (query) => {
      const data = query.state.data as Incident[];
      if (!data) return 5000;
      const hasActive = data.some((inc) => inc.status === 'investigating' || inc.status === 'queued');
      return hasActive ? 5000 : false;
    },
  });

  const incidents = allIncidents.slice(0, 10);

  const handleQuickInvestigate = async (e: React.FormEvent) => {
    e.preventDefault();
    const desc = promptDesc.trim();
    if (!desc || creating) return;
    setCreating(true);
    setCreateErr(null);
    const derivedTitle = promptTitle.trim() || desc.split(/[.!?\n]/)[0].slice(0, 72) || 'New Incident Investigation';
    try {
      const res = await createIncident({ title: derivedTitle, description: desc });
      if (res && res.id) {
        navigate(`/incidents/${res.id}`);
      } else {
        setCreateErr('Failed to start investigation. Please try again.');
      }
    } catch (error: unknown) {
      let msg = 'Unable to start investigation. Please check connected sources and try again.';
      if (error && typeof error === 'object' && 'response' in error) {
        const ax = error as { response?: { data?: { detail?: string } } };
        if (ax.response?.data?.detail) msg = ax.response.data.detail;
      } else if (error instanceof Error) {
        msg = error.message;
      }
      setCreateErr(msg);
    } finally {
      setCreating(false);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '—';
    try {
      const date = new Date(dateString);
      return isNaN(date.getTime()) ? '—' : date.toLocaleString();
    } catch {
      return '—';
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'completed': return 'completed';
      case 'investigating': return 'investigating';
      case 'failed': return 'failed';
      case 'insufficient_evidence': return 'insufficient';
      case 'queued': return 'queued';
      default: return 'queued';
    }
  };

  const getConfidenceColor = (level: string) => {
    switch (level) {
      case 'High': return 'var(--status-high)';
      case 'Medium': return 'var(--status-medium)';
      case 'Low': return 'var(--status-low)';
      default: return 'var(--text-muted)';
    }
  };

  return (
    <div>
      {/* Hero & Main AI Input Section */}
      <section className="hero-section">
        <div className="hero-eyebrow">
          <span className="hero-eyebrow-dot" />
          Evidence-First AI Root Cause Analysis
        </div>

        <h1 className="hero-headline">
          Investigate Incidents with{' '}
          <span className="hero-headline-accent">Verified Evidence</span>
        </h1>

        <p className="hero-subtitle">
          Describe what is breaking in plain language. Causely correlates commits, logs,
          databases, and external services into an explainable root cause report.
        </p>

        <form onSubmit={handleQuickInvestigate}>
          <div className="prompt-bar-row">
            <div className="prompt-box">
              <input
                type="text"
                className="prompt-input"
                value={promptDesc}
                onChange={(e) => setPromptDesc(e.target.value)}
                placeholder="Describe symptoms, affected service, or error signature..."
                aria-label="Incident prompt"
                required
              />
              <button
                type="submit"
                className="prompt-submit-btn"
                disabled={creating || !promptDesc.trim()}
              >
                <Sparkles size={16} />
                {creating ? 'Investigating...' : 'Investigate'}
              </button>
            </div>

            <button
              type="button"
              className={`prompt-options-btn ${showOptions ? 'active' : ''}`}
              onClick={() => setShowOptions((v) => !v)}
              title="Toggle advanced options"
            >
              <SlidersHorizontal size={16} />
              <span>Options</span>
            </button>
          </div>

          {showOptions && (
            <div className="card" style={{ maxWidth: '820px', margin: '0.9rem auto 0', textAlign: 'left', padding: '1.15rem 1.25rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-end' }}>
                <div style={{ flex: 1, minWidth: '240px' }}>
                  <label className="input-label" htmlFor="quick-title">Optional Incident Title</label>
                  <input
                    id="quick-title"
                    type="text"
                    className="input-field"
                    value={promptTitle}
                    onChange={(e) => setPromptTitle(e.target.value)}
                    placeholder="e.g. 500 Errors in Checkout API"
                  />
                </div>
                <Link to="/incidents/new" className="btn btn-purple">
                  Full Readiness View <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          )}

          {createErr && (
            <div style={{ maxWidth: '820px', margin: '0.9rem auto 0', padding: '0.75rem 1rem', borderRadius: '12px', background: 'rgba(248, 113, 113, 0.1)', border: '1px solid rgba(248, 113, 113, 0.3)', color: '#FCA5A5', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', textAlign: 'left' }}>
              <AlertTriangle size={16} style={{ flexShrink: 0 }} />
              <span>{createErr}</span>
            </div>
          )}
        </form>

        <div className="prompt-tags">
          {QUICK_PROMPTS.map((item) => (
            <button
              key={item.label}
              type="button"
              className={`tag-chip ${promptDesc === item.description ? 'selected-green' : ''}`}
              onClick={() => {
                setPromptTitle(item.title);
                setPromptDesc(item.description);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {/* Workspace Metrics */}
      <div className="grid grid-cols-4" style={{ marginBottom: '2.5rem' }}>
        <div className="card card-interactive">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.7rem', color: 'var(--text-secondary)', fontSize: '0.86rem', fontWeight: 500 }}>
            <AlertCircle size={17} color="var(--kpi-incidents)" />
            <span>Total Incidents</span>
          </div>
          <div style={{ fontSize: '2.15rem', fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.15 }}>
            {statsError ? <span style={{ fontSize: '0.95rem', color: 'var(--status-failed)' }}>Error</span> : statsLoading ? '...' : stats?.total_incidents || 0}
          </div>
        </div>

        <div className="card card-interactive">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.7rem', color: 'var(--text-secondary)', fontSize: '0.86rem', fontWeight: 500 }}>
            <CheckCircle size={17} color="var(--kpi-completed)" />
            <span>Completed Investigations</span>
          </div>
          <div style={{ fontSize: '2.15rem', fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.15 }}>
            {statsError ? <span style={{ fontSize: '0.95rem', color: 'var(--status-failed)' }}>Error</span> : statsLoading ? '...' : stats?.completed_investigations || 0}
          </div>
        </div>

        <div className="card card-interactive">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.7rem', color: 'var(--text-secondary)', fontSize: '0.86rem', fontWeight: 500 }}>
            <Activity size={17} color="var(--kpi-confidence)" />
            <span>Avg Confidence</span>
          </div>
          <div style={{ fontSize: '2.15rem', fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.15, color: getConfidenceColor(stats?.avg_confidence_level || 'None') }}>
            {statsError ? <span style={{ fontSize: '0.95rem', color: 'var(--status-failed)' }}>Error</span> : statsLoading ? '...' : (stats?.avg_confidence > 0 ? Math.round(stats.avg_confidence * 100) + '%' : 'Pending')}
          </div>
        </div>

        <div className="card card-interactive">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.7rem', color: 'var(--text-secondary)', fontSize: '0.86rem', fontWeight: 500 }}>
            <Database size={17} color="var(--kpi-sources)" />
            <span>Sources Connected</span>
          </div>
          <div style={{ fontSize: '2.15rem', fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.15 }}>
            {statsError ? <span style={{ fontSize: '0.95rem', color: 'var(--status-failed)' }}>Error</span> : statsLoading ? '...' : stats?.sources_connected || 0}
          </div>
        </div>
      </div>

      {/* Recent Investigations */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: '1rem', flexWrap: 'wrap' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.025em' }}>Recent Investigations</h2>
        <div style={{ display: 'flex', gap: '0.65rem' }}>
          <Link to="/sources" className="btn btn-secondary">
            Manage Sources
          </Link>
          <Link to="/incidents/new" className="btn btn-primary">
            Start New Investigation
          </Link>
        </div>
      </div>

      <div className="table-wrapper">
        {incidentsError ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--status-failed)' }}>
            Unable to load incidents. Please try refreshing.
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Status</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '2rem' }}>Loading...</td>
                </tr>
              ) : incidents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty-state">
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '1.5rem 0' }}>
                      <p>No investigations yet. Connect your evidence sources or describe an incident above.</p>
                      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                        <Link to="/sources" className="btn btn-secondary">Connect Sources</Link>
                        <Link to="/incidents/new" className="btn btn-primary">Start New Investigation</Link>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                incidents.map((incident: Incident) => (
                  <tr key={incident.id}>
                    <td className="mono" style={{ color: 'var(--text-secondary)' }}>{incident.id.slice(0, 8)}</td>
                    <td style={{ fontWeight: 500 }}>{incident.title}</td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(incident.status)}`}>
                        {incident.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{formatDate(incident.createdAt)}</td>
                    <td>
                      <Link to={`/incidents/${incident.id}`} style={{ color: 'var(--accent)', fontWeight: 600 }}>
                        View →
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
