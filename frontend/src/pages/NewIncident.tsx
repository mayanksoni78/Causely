import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useProject } from '../contexts/ProjectContext';
import { createIncident, getReadiness } from '../lib/api';
import { CheckCircle, AlertTriangle, AlertCircle, Sparkles, ShieldCheck } from 'lucide-react';

const NewIncident = () => {
  const { currentProject } = useProject();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
  });

  const { data: readiness, isLoading: readinessLoading, isError: readinessError } = useQuery({
    queryKey: ['readiness', currentProject?.id],
    enabled: !!currentProject?.id,
    queryFn: getReadiness,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);
    try {
      const res = await createIncident({
        title: formData.title,
        description: formData.description,
      });
      if (res && res.id) {
        navigate(`/incidents/${res.id}`);
      } else {
        setErrorMessage('Failed to create incident. Please try again.');
      }
    } catch (error: unknown) {
      let msg = 'Investigation failed. Please check the connected sources and try again.';
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { detail?: string } } };
        if (axiosError.response?.data?.detail) {
          msg = axiosError.response.data.detail;
        } else if (error instanceof Error) {
          msg = error.message;
        }
      } else if (error instanceof Error) {
        msg = error.message;
      }
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const renderReadinessItem = (label: string, isReady: boolean) => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0.55rem 0.75rem',
        borderRadius: '10px',
        background: isReady ? 'rgba(117, 214, 160, 0.08)' : 'rgba(255, 255, 255, 0.02)',
        border: `1px solid ${isReady ? 'rgba(117, 214, 160, 0.25)' : 'var(--border-color)'}`,
        color: isReady ? 'var(--accent-mint)' : 'var(--text-muted)',
        fontSize: '0.86rem',
      }}
    >
      <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        {isReady ? <CheckCircle size={15} color="var(--accent)" /> : <AlertCircle size={15} />}
        <span>{label}</span>
      </span>
      <span style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase' }}>
        {isReady ? 'Ready' : 'Missing'}
      </span>
    </div>
  );

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">New Incident Investigation</h1>
          <p className="page-subtitle">
            Provide a natural language description. Causely will extract entities, query connected sources, and verify root causes.
          </p>
        </div>
      </header>

      <div className="investigation-grid" style={{ alignItems: 'start' }}>
        <div className="card">
          {errorMessage && (
            <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: 'rgba(248, 113, 113, 0.1)', border: '1px solid rgba(248, 113, 113, 0.35)', borderRadius: '12px', display: 'flex', gap: '0.75rem', color: '#FCA5A5', alignItems: 'flex-start' }}>
              <AlertTriangle size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <h4 style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Failed to start investigation</h4>
                <p style={{ fontSize: '0.9rem' }}>{errorMessage}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label className="input-label" htmlFor="title">Incident Title</label>
              <input
                type="text"
                id="title"
                name="title"
                className="input-field"
                required
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. 500 Errors in Checkout API"
              />
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="description">Incident Description</label>
              <div className="prompt-box" style={{ flexDirection: 'column', alignItems: 'stretch', padding: '1rem 1.15rem' }}>
                <textarea
                  id="description"
                  name="description"
                  className="prompt-input"
                  required
                  rows={6}
                  value={formData.description}
                  onChange={handleChange}
                  placeholder='e.g. "Checkout API started returning 500 errors after today&apos;s deployment. Users are reporting timeouts on checkout-service over the last 2 hours."'
                  style={{ lineHeight: 1.6 }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(17, 23, 25, 0.08)', gap: '1rem', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.8rem', color: '#5F6B73' }}>
                    Include errors, affected services, and timeframes.
                  </span>
                  <button type="submit" className="prompt-submit-btn" disabled={loading}>
                    <Sparkles size={16} />
                    {loading ? 'Starting...' : 'Start Investigation'}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <ShieldCheck size={19} color="var(--accent)" />
            <h3 style={{ fontSize: '1.08rem', fontWeight: 700 }}>Investigation Readiness</h3>
          </div>

          {readinessLoading ? (
            <div className="text-secondary">Calculating readiness...</div>
          ) : readinessError ? (
            <div style={{ color: '#FCA5A5', padding: '0.9rem', backgroundColor: 'rgba(248, 113, 113, 0.08)', borderRadius: '10px', border: '1px solid rgba(248, 113, 113, 0.25)', fontSize: '0.88rem' }}>
              Unable to calculate investigation readiness. Please refresh to try again.
            </div>
          ) : (
            <>
              <div style={{ marginBottom: '1.25rem', padding: '1rem', borderRadius: '12px', background: 'var(--bg-surface)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '2rem', fontWeight: 600, lineHeight: 1.1, color: (readiness?.score || 0) >= 50 ? 'var(--accent)' : 'var(--accent-gold)' }}>
                  {readiness?.score || 0}%
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Evidence Coverage Score</div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <h4 style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                  Scope Check
                </h4>
                {renderReadinessItem('Code & Commits (GitHub)', !!readiness?.github)}
                {renderReadinessItem('Application Logs', !!readiness?.logs)}
                {renderReadinessItem('Database Schemas', !!readiness?.database)}
                {renderReadinessItem('Historical Incidents', !!readiness?.history)}
                {renderReadinessItem('External Services', !!readiness?.external_services)}
              </div>

              {(readiness?.score || 0) < 50 && (
                <div style={{ marginTop: '1.15rem', padding: '0.85rem', backgroundColor: 'rgba(233, 197, 140, 0.08)', border: '1px solid rgba(233, 197, 140, 0.3)', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '0.6rem', color: 'var(--accent-gold)', fontSize: '0.83rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                    <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>Limited evidence coverage may reduce investigation confidence.</span>
                  </div>
                  <Link to="/sources" className="btn btn-purple" style={{ width: '100%' }}>
                    Connect More Sources
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default NewIncident;
