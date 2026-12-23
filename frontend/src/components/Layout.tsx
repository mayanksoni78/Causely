import { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Home,
  Sparkles,
  List,
  Plug,
  Settings,
  LogOut,
  User,
  Sun,
  Moon,
  ChevronDown,
  Users,
  Check,
  Plus,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useProject } from '../contexts/ProjectContext';
import { BrandLogo } from './BrandLogo';
import { getUsage } from '../lib/api';

function getInitials(name?: string, email?: string): string {
  const source = (name || '').trim();
  if (source) {
    const parts = source.split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return source.slice(0, 2).toUpperCase();
  }
  return email ? email.charAt(0).toUpperCase() : 'U';
}

const Layout = () => {
  const { user, logout } = useAuth();
  const { projects, currentProject, setCurrentProjectId } = useProject();
  const navigate = useNavigate();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [isLightMode, setIsLightMode] = useState(() => {
    return localStorage.getItem('causely_theme') === 'light';
  });
  const [projectSwitcherOpen, setProjectSwitcherOpen] = useState(false);
  const [createProjectModalOpen, setCreateProjectModalOpen] = useState(false);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [newProjectEnv, setNewProjectEnv] = useState('development');
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('MEMBER');
  const [isInviting, setIsInviting] = useState(false);
  const [inviteMsg, setInviteMsg] = useState('');

  const { data: usage } = useQuery<{ daily_used: number; daily_limit: number }>({
    queryKey: ['usage'],
    queryFn: getUsage,
    enabled: !!user && profileOpen,
    staleTime: 30_000,
  });

  useEffect(() => {
    if (isLightMode) {
      document.documentElement.classList.add('light');
      localStorage.setItem('causely_theme', 'light');
    } else {
      document.documentElement.classList.remove('light');
      localStorage.setItem('causely_theme', 'dark');
    }
  }, [isLightMode]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProjectSwitcherOpen(false);
        setCreateProjectModalOpen(false);
        setInviteModalOpen(false);
        setProfileOpen(false);
        setMobileNavOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) {
      setCreateError('Project name is required');
      return;
    }
    setIsCreating(true);
    setCreateError('');
    try {
      const { createProject } = await import('../lib/api');
      const res = await createProject({
        name: newProjectName,
        description: newProjectDesc,
        environment: newProjectEnv,
      });
      setCurrentProjectId(res.id);
      setCreateProjectModalOpen(false);
      setNewProjectName('');
      setNewProjectDesc('');
    } catch {
      setCreateError('Failed to create project');
    } finally {
      setIsCreating(false);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProject || !inviteEmail.trim()) return;
    setIsInviting(true);
    setInviteMsg('');
    try {
      const { inviteProjectMember } = await import('../lib/api');
      await inviteProjectMember(currentProject.id, inviteEmail, inviteRole);
      setInviteMsg('Invitation sent successfully.');
      setInviteEmail('');
    } catch {
      setInviteMsg('Failed to send invitation.');
    } finally {
      setIsInviting(false);
    }
  };

  const prefetchRoute = (path: string) => {
    switch (path) {
      case '/':
        import('../pages/Dashboard');
        break;
      case '/incidents/new':
        import('../pages/NewIncident');
        break;
      case '/incidents':
        import('../pages/History');
        break;
      case '/sources':
        import('../pages/ConnectSources');
        break;
      case '/settings':
        import('../pages/Settings');
        break;
    }
  };

  const navItems = [
    { to: '/', label: 'Dashboard', icon: <Home size={15} />, end: true },
    { to: '/incidents/new', label: 'Investigate', icon: <Sparkles size={15} /> },
    { to: '/incidents', label: 'History', icon: <List size={15} />, end: true },
    { to: '/sources', label: 'Sources', icon: <Plug size={15} /> },
    { to: '/settings', label: 'Settings', icon: <Settings size={15} /> },
  ];

  const initials = getInitials(user?.name, user?.email);

  return (
    <div className="app-shell">
      <div className="app-bg-atmosphere">
        <div className="planetary-horizon-upper" />
      </div>

      {/* Top Navigation Bar */}
      <header className="navbar">
        <div className="navbar-inner">
          {/* Left: Brand + Project Switcher */}
          <div className="navbar-left">
            <NavLink to="/" className="brand-link">
              <BrandLogo size="default" markVariant="app-icon" />
            </NavLink>

            <div className="project-pill">
              <button
                type="button"
                className="project-pill-btn"
                onClick={() => setProjectSwitcherOpen((v) => !v)}
                title="Switch Project"
              >
                <span className="project-dot">
                  {currentProject?.name.charAt(0).toUpperCase() || 'P'}
                </span>
                <span
                  className="project-pill-name"
                  style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                >
                  {currentProject?.name || 'Select Project'}
                </span>
                <ChevronDown size={14} className="text-secondary" style={{ flexShrink: 0 }} />
              </button>

              {projectSwitcherOpen && (
                <>
                  <div style={{ position: 'fixed', inset: 0, zIndex: 69 }} onClick={() => setProjectSwitcherOpen(false)} />
                  <div className="dropdown-menu dropdown-menu--left" style={{ maxHeight: '360px', overflowY: 'auto' }}>
                    <div
                      style={{
                        padding: '0.65rem 0.9rem 0.35rem',
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        color: 'var(--text-muted)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                      }}
                    >
                      Workspaces
                    </div>
                    {projects.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setCurrentProjectId(p.id);
                          setProjectSwitcherOpen(false);
                        }}
                        style={{
                          display: 'flex',
                          width: '100%',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '0.55rem 0.9rem',
                          color: p.id === currentProject?.id ? 'var(--accent-mint)' : 'var(--text-primary)',
                          fontSize: '0.86rem',
                          fontWeight: p.id === currentProject?.id ? 600 : 400,
                        }}
                        onMouseOver={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.035)')}
                        onMouseOut={(e) => (e.currentTarget.style.background = 'transparent')}
                      >
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                          <span className="project-dot" style={{ opacity: p.id === currentProject?.id ? 1 : 0.65 }}>
                            {p.name.charAt(0).toUpperCase()}
                          </span>
                          {p.name}
                        </span>
                        {p.id === currentProject?.id && <Check size={14} color="var(--accent-mint)" />}
                      </button>
                    ))}

                    <div style={{ borderTop: '1px solid var(--border-color)', margin: '0.35rem 0' }} />

                    <button
                      type="button"
                      onClick={() => {
                        setProjectSwitcherOpen(false);
                        setCreateProjectModalOpen(true);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.55rem',
                        width: '100%',
                        padding: '0.55rem 0.9rem',
                        fontSize: '0.84rem',
                        color: 'var(--text-secondary)',
                      }}
                      onMouseOver={(e) => {
                        e.currentTarget.style.background = 'rgba(255,255,255,0.035)';
                        e.currentTarget.style.color = 'var(--text-primary)';
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.color = 'var(--text-secondary)';
                      }}
                    >
                      <Plus size={15} /> Create New Project
                    </button>

                    {currentProject?.role === 'OWNER' && (
                      <button
                        type="button"
                        onClick={() => {
                          setProjectSwitcherOpen(false);
                          setInviteModalOpen(true);
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.55rem',
                          width: '100%',
                          padding: '0.55rem 0.9rem',
                          fontSize: '0.84rem',
                          color: 'var(--text-secondary)',
                        }}
                        onMouseOver={(e) => {
                          e.currentTarget.style.background = 'rgba(255,255,255,0.035)';
                          e.currentTarget.style.color = 'var(--text-primary)';
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.background = 'transparent';
                          e.currentTarget.style.color = 'var(--text-secondary)';
                        }}
                      >
                        <Users size={15} /> Invite Members
                      </button>
                    )}

                    <NavLink
                      to="/settings"
                      onClick={() => setProjectSwitcherOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.55rem',
                        width: '100%',
                        padding: '0.55rem 0.9rem',
                        fontSize: '0.84rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <Settings size={15} /> Manage Project
                    </NavLink>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Center: Navigation Links */}
          <nav className="navbar-center" aria-label="Main navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onMouseEnter={() => prefetchRoute(item.to)}
                onFocus={() => prefetchRoute(item.to)}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Right: Theme, Settings, Profile, Mobile Toggle */}
          <div className="navbar-right">
            <button
              type="button"
              className="nav-icon-btn"
              onClick={() => setIsLightMode((v) => !v)}
              title={isLightMode ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              aria-label="Toggle theme"
            >
              {isLightMode ? <Moon size={15} /> : <Sun size={15} />}
            </button>

            {user && (
              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="profile-btn"
                  onClick={() => setProfileOpen((v) => !v)}
                  aria-label="User menu"
                >
                  <span className="profile-avatar">
                    {initials || <User size={14} />}
                  </span>
                  <ChevronDown size={13} className="text-secondary" />
                </button>

                {profileOpen && (
                  <>
                    <div style={{ position: 'fixed', inset: 0, zIndex: 69 }} onClick={() => setProfileOpen(false)} />
                    <div className="dropdown-menu" style={{ minWidth: '260px' }}>
                      <div
                        style={{
                          padding: '1rem',
                          borderBottom: '1px solid var(--border-color)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.75rem',
                        }}
                      >
                        <span className="profile-avatar profile-avatar--lg">{initials}</span>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {user.name || 'Account'}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {user.email}
                          </div>
                        </div>
                      </div>

                      {usage && (
                        <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border-color)', background: 'rgba(16, 30, 43, 0.45)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                            <span>Daily Investigations</span>
                            <span className="mono">{usage.daily_used} / {usage.daily_limit}</span>
                          </div>
                          <div style={{ height: '4px', borderRadius: '999px', background: 'var(--bg-main)', overflow: 'hidden' }}>
                            <div
                              style={{
                                height: '100%',
                                width: `${Math.min(100, (usage.daily_used / Math.max(1, usage.daily_limit)) * 100)}%`,
                                background: 'var(--accent-mint)',
                              }}
                            />
                          </div>
                        </div>
                      )}

                      <div style={{ padding: '0.4rem' }}>
                        <NavLink
                          to="/settings"
                          onClick={() => setProfileOpen(false)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.6rem',
                            padding: '0.55rem 0.75rem',
                            borderRadius: '8px',
                            color: 'var(--text-secondary)',
                            fontSize: '0.85rem',
                          }}
                        >
                          <Settings size={15} /> Account &amp; LLM Settings
                        </NavLink>
                        <NavLink
                          to="/incidents"
                          onClick={() => setProfileOpen(false)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.6rem',
                            padding: '0.55rem 0.75rem',
                            borderRadius: '8px',
                            color: 'var(--text-secondary)',
                            fontSize: '0.85rem',
                          }}
                        >
                          <List size={15} /> Investigation History
                        </NavLink>
                        <NavLink
                          to="/sources"
                          onClick={() => setProfileOpen(false)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.6rem',
                            padding: '0.55rem 0.75rem',
                            borderRadius: '8px',
                            color: 'var(--text-secondary)',
                            fontSize: '0.85rem',
                          }}
                        >
                          <Plug size={15} /> Connected Sources
                        </NavLink>
                      </div>

                      <div style={{ borderTop: '1px solid var(--border-color)', padding: '0.4rem' }}>
                        <button
                          type="button"
                          onClick={handleLogout}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.6rem',
                            padding: '0.55rem 0.75rem',
                            borderRadius: '8px',
                            color: '#E2A8A8',
                            fontSize: '0.85rem',
                          }}
                          onMouseOver={(e) => (e.currentTarget.style.background = 'rgba(201, 130, 130, 0.1)')}
                          onMouseOut={(e) => (e.currentTarget.style.background = 'transparent')}
                        >
                          <LogOut size={15} /> Log out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            <button
              type="button"
              className="nav-icon-btn mobile-menu-btn"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Toggle navigation menu"
            >
              {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="mobile-drawer">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileNavOpen(false)}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="main-content">
        <Outlet />
      </main>

      {/* Create Project Modal */}
      {createProjectModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            backgroundColor: 'rgba(4, 9, 16, 0.75)',
            backdropFilter: 'blur(6px)',
          }}
        >
          <div className="card" style={{ width: '100%', maxWidth: '430px' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Create New Project</h2>
            <form onSubmit={handleCreateProject}>
              <div className="input-group">
                <label className="input-label">Project Name *</label>
                <input
                  type="text"
                  className="input-field"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="e.g. Checkout Service"
                  autoFocus
                />
              </div>
              <div className="input-group">
                <label className="input-label">Description</label>
                <input
                  type="text"
                  className="input-field"
                  value={newProjectDesc}
                  onChange={(e) => setNewProjectDesc(e.target.value)}
                  placeholder="Brief description"
                />
              </div>
              <div className="input-group">
                <label className="input-label">Environment</label>
                <select className="input-field" value={newProjectEnv} onChange={(e) => setNewProjectEnv(e.target.value)}>
                  <option value="development">Development</option>
                  <option value="staging">Staging</option>
                  <option value="production">Production</option>
                </select>
              </div>
              {createError && <div style={{ color: 'var(--status-low)', fontSize: '0.85rem', marginBottom: '1rem' }}>{createError}</div>}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setCreateProjectModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isCreating}>
                  {isCreating ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invite Members Modal */}
      {inviteModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            backgroundColor: 'rgba(4, 9, 16, 0.75)',
            backdropFilter: 'blur(6px)',
          }}
        >
          <div className="card" style={{ width: '100%', maxWidth: '430px' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '0.4rem' }}>Invite Members</h2>
            <p className="text-secondary" style={{ fontSize: '0.9rem', marginBottom: '1.25rem' }}>
              Invite teammates to <strong>{currentProject?.name}</strong>
            </p>
            <form onSubmit={handleInvite}>
              <div className="input-group">
                <label className="input-label">Email</label>
                <input
                  type="email"
                  className="input-field"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="teammate@company.com"
                  autoFocus
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">Role</label>
                <select className="input-field" value={inviteRole} onChange={(e) => setInviteRole(e.target.value)}>
                  <option value="MEMBER">Member</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
              {inviteMsg && (
                <div style={{ color: inviteMsg.includes('Failed') ? 'var(--status-low)' : 'var(--status-high)', fontSize: '0.85rem', marginBottom: '1rem' }}>
                  {inviteMsg}
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setInviteModalOpen(false)}>
                  Close
                </button>
                <button type="submit" className="btn btn-primary" disabled={isInviting || !inviteEmail}>
                  {isInviting ? 'Sending...' : 'Send Invitation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Layout;
