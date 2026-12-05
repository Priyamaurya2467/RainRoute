
import React, {
  useState,
  useEffect,
  createContext,
  useContext
} from 'react';

import {
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
  useParams
} from 'react-router-dom';

import { api, asset } from './api';

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup
} from 'react-leaflet';

import 'leaflet/dist/leaflet.css';
import "./style.css";

// ======================================
// AUTH CONTEXT
// ======================================

const AuthContext = createContext(null);

function useAuth() {
  return useContext(AuthContext);
}

// ======================================
// HELPERS
// ======================================

function Status({ children }) {
  const value = String(children || '').toLowerCase();

  let type = 'neutral';

  if (value.includes('resolved')) type = 'success';
  else if (value.includes('verified')) type = 'info';
  else if (value.includes('severe') || value.includes('high')) type = 'danger';
  else if (value.includes('reported') || value.includes('moderate')) type = 'warning';
  else if (value.includes('low')) type = 'success';

  return <span className={`status status-${type}`}>{children || 'Unknown'}</span>;
}

function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="heading-action">{action}</div>}
    </div>
  );
}

function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">⌁</div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}

function Loading() {
  return (
    <div className="loading-state">
      <span className="loader" />
      <p>Loading your data...</p>
    </div>
  );
}

// ======================================
// COMMON LAYOUT
// ======================================

function Shell({ children }) {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="app-shell">
      <header className="navbar">
        <Link className="brand" to="/">
          <span className="brand-symbol">R</span>
          <span>Rain<span>Route</span></span>
        </Link>

        <button
          className="mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          type="button"
          aria-label="Toggle navigation"
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        <nav className={menuOpen ? 'nav-links nav-open' : 'nav-links'}>
          <Link to="/reports" onClick={() => setMenuOpen(false)}>Explore</Link>
          <Link to="/map" onClick={() => setMenuOpen(false)}>Live Map</Link>

          {user ? (
            <>
              <Link to="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</Link>
              <Link to="/my" onClick={() => setMenuOpen(false)}>My Reports</Link>

              {user.role === 'admin' && (
                <Link to="/admin" onClick={() => setMenuOpen(false)}>Admin</Link>
              )}

              <div className="nav-user">
                <span className="avatar">
                  {(user.name || user.email || 'U').charAt(0).toUpperCase()}
                </span>
                <button className="logout-btn" onClick={logout} type="button">
                  Log out
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)}>Login</Link>
              <Link className="nav-cta" to="/register" onClick={() => setMenuOpen(false)}>
                Get Started <span>↗</span>
              </Link>
            </>
          )}
        </nav>
      </header>

      <main className="main-content">{children}</main>

      <footer className="footer">
        <div className="footer-brand">
          <span className="brand-symbol">R</span>
          <strong>RainRoute</strong>
        </div>
        <p>Technology for safer journeys and smarter communities.</p>
        <span>© {new Date().getFullYear()} RainRoute</span>
      </footer>
    </div>
  );
}

// ======================================
// LANDING PAGE
// ======================================

function Landing() {
  return (
    <Shell>
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-label">
            <span className="live-dot" />
            COMMUNITY-POWERED ROAD SAFETY
          </div>

          <h1>
            Every journey.
            <br />
            <span>Safer with awareness.</span>
          </h1>

          <p className="hero-description">
            Know what's happening on the roads before you get there.
            Report waterlogging, discover risky routes and help your
            community stay one step ahead.
          </p>

          <div className="hero-actions">
            <Link className="btn primary-btn" to="/register">
              Start Reporting <span>↗</span>
            </Link>
            <Link className="btn secondary-btn" to="/map">
              Explore Map <span>⌖</span>
            </Link>
          </div>

          <div className="hero-trust">
            <span className="trust-icon">◈</span>
            Real community reports. Better travel decisions.
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-glow" />
          <div className="radar radar-one" />
          <div className="radar radar-two" />
          <div className="radar radar-three" />

          <div className="radar-center">
            <span>⌖</span>
          </div>

          <div className="floating-card card-top">
            <span className="floating-icon">⌖</span>
            <div>
              <strong>Location tracking</strong>
              <small>GPS-enabled reports</small>
            </div>
            <span className="live-dot" />
          </div>

          <div className="floating-card card-bottom">
            <span className="floating-icon danger-icon">!</span>
            <div>
              <strong>Road alert</strong>
              <small>Community safety update</small>
            </div>
            <Status>High</Status>
          </div>

          <div className="visual-caption">
            <span className="live-dot" /> YOUR CITY. YOUR COMMUNITY.
          </div>
        </div>
      </section>

      <section className="feature-strip">
        <div>
          <span className="feature-number">01</span>
          <div>
            <h3>Report incidents</h3>
            <p>Share road conditions and waterlogging details.</p>
          </div>
        </div>

        <div>
          <span className="feature-number">02</span>
          <div>
            <h3>Discover locations</h3>
            <p>Explore reports through an interactive map.</p>
          </div>
        </div>

        <div>
          <span className="feature-number">03</span>
          <div>
            <h3>Stay informed</h3>
            <p>Follow updates from your local community.</p>
          </div>
        </div>
      </section>

      <section className="landing-bottom">
        <div>
          <span className="eyebrow">BUILT FOR EVERYONE</span>
          <h2>Better information.<br /><span>Safer decisions.</span></h2>
          <p>
            A connected platform where citizens can share information
            and make road safety a community effort.
          </p>
        </div>

        <div className="landing-cta">
          <div className="cta-icon">↗</div>
          <h3>Be part of the change.</h3>
          <p>Your report could help someone choose a safer route.</p>
          <Link className="btn primary-btn" to="/register">
            Join RainRoute
          </Link>
        </div>
      </section>
    </Shell>
  );
}

// ======================================
// LOGIN AND REGISTER
// ======================================

function Auth({ mode }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirm: ''
  });

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError('');

    if (mode === 'register' && form.password !== form.confirm) {
      setError('Passwords do not match');
      return;
    }

    setBusy(true);

    try {
      const payload = {
        email: form.email.trim().toLowerCase(),
        password: form.password
      };

      if (mode === 'register') {
        payload.name = form.name.trim();
      }

      const data = await api('/auth/' + mode, {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      if (!data.token || !data.user) {
        throw new Error('Invalid authentication response');
      }

      login(data);
      navigate('/dashboard', { replace: true });

    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      <div className="auth-layout">
        <div className="auth-side">
          <span className="eyebrow">WELCOME TO RAINROUTE</span>
          <h1>Move smarter.<br /><span>Travel safer.</span></h1>
          <p>
            Join a community working together to make everyday
            journeys more informed and safer.
          </p>

          <div className="auth-points">
            <div><span>✓</span> Community-driven information</div>
            <div><span>✓</span> GPS-based road reports</div>
            <div><span>✓</span> Real-time report updates</div>
          </div>

          <div className="auth-decoration">R</div>
        </div>

        <div className="auth-card">
          <div className="auth-card-top">
            <span className="eyebrow">{mode === 'login' ? 'YOUR WORKSPACE' : 'GET CONNECTED'}</span>
            <h2>{mode === 'login' ? 'Welcome back' : 'Create account'}</h2>
            <p>
              {mode === 'login'
                ? 'Sign in to access your RainRoute dashboard.'
                : 'Start contributing to safer journeys today.'}
            </p>
          </div>

          <form onSubmit={submit} className="form-stack">
            {mode === 'register' && (
              <label>
                Full name
                <input
                  required
                  value={form.name}
                  placeholder="Enter your name"
                  onChange={e => setForm({ ...form, name: e.target.value })}
                />
              </label>
            )}

            <label>
              Email address
              <input
                required
                type="email"
                value={form.email}
                placeholder="you@example.com"
                onChange={e => setForm({ ...form, email: e.target.value })}
              />
            </label>

            <label>
              Password
              <input
                required
                minLength={8}
                type="password"
                value={form.password}
                placeholder="Minimum 8 characters"
                onChange={e => setForm({ ...form, password: e.target.value })}
              />
            </label>

            {mode === 'register' && (
              <label>
                Confirm password
                <input
                  required
                  type="password"
                  value={form.confirm}
                  placeholder="Enter password again"
                  onChange={e => setForm({ ...form, confirm: e.target.value })}
                />
              </label>
            )}

            {error && <p className="error">{error}</p>}

            <button className="btn primary-btn full-btn" disabled={busy} type="submit">
              {busy ? 'Please wait...' : mode === 'login' ? 'Sign In →' : 'Create Account →'}
            </button>
          </form>

          <div className="auth-switch">
            {mode === 'login' ? (
              <>New to RainRoute? <Link to="/register">Create an account</Link></>
            ) : (
              <>Already registered? <Link to="/login">Sign in</Link></>
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}

// ======================================
// PROTECTED ROUTES
// ======================================

function Protected({ children, admin = false }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  if (admin && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

// ======================================
// DASHBOARD
// ======================================

function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    api('/dashboard')
      .then(result => {
        if (active) setData(result);
      })
      .catch(err => {
        if (active) setError(err.message);
      });

    return () => { active = false; };
  }, []);

  return (
    <Shell>
      <PageHeading
        eyebrow="YOUR PERSONAL WORKSPACE"
        title="Dashboard"
        description="Monitor your reports and stay updated on road conditions."
        action={<Link className="btn primary-btn" to="/report">＋ New Report</Link>}
      />

      {error && <p className="error">{error}</p>}

      {!data ? <Loading /> : (
        <>
          <div className="welcome-banner">
            <div>
              <span className="eyebrow">RAINROUTE OVERVIEW</span>
              <h2>Your contribution makes a difference.</h2>
              <p>Every report helps improve community awareness.</p>
            </div>
            <div className="welcome-symbol">⌖</div>
          </div>

          <div className="stats">
            {Object.entries(data.stats || {}).map(([key, value], index) => (
              <div className="stat-card" key={key}>
                <span className="stat-index">0{index + 1}</span>
                <small>{key.replace(/_/g, ' ')}</small>
                <strong>{value ?? 0}</strong>
                <span className="stat-caption">Total records</span>
              </div>
            ))}
          </div>

          <div className="section-heading">
            <div>
              <span className="eyebrow">ACTIVITY</span>
              <h2>Recent reports</h2>
            </div>
            <Link to="/my" className="text-link">View all reports →</Link>
          </div>

          <div className="panel">
            {data.recent?.length ? (
              <div className="report-list">
                {data.recent.map(report => (
                  <Link className="report-row" key={report.id} to={'/detail/' + report.id}>
                    <div className="report-row-icon">⌖</div>
                    <div className="report-row-info">
                      <strong>{report.title}</strong>
                      <small>Report #{report.id}</small>
                    </div>
                    <Status>{report.status}</Status>
                    <span className="row-arrow">↗</span>
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No recent activity"
                description="Create your first report to get started."
                action={<Link className="btn primary-btn" to="/report">Create report</Link>}
              />
            )}
          </div>
        </>
      )}
    </Shell>
  );
}

// ======================================
// ADMIN DASHBOARD
// ======================================

function Admin() {
  const [data, setData] = useState(null);
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  async function load() {
    try {
      const [overview, userData, reportData] = await Promise.all([
        api('/admin/overview'),
        api('/admin/users'),
        api('/reports')
      ]);

      setData(overview);
      setUsers(Array.isArray(userData) ? userData : []);
      setReports(Array.isArray(reportData) ? reportData : []);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { load(); }, []);

  async function toggleUser(user) {
    try {
      await api('/admin/users/' + user.id, {
        method: 'PATCH',
        body: JSON.stringify({ active: !user.active })
      });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function changeStatus(report, status) {
    setBusyId(report.id);
    setError('');

    try {
      await api('/admin/reports/' + report.id + '/status', {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <Shell>
      <PageHeading
        eyebrow="SYSTEM CONTROL CENTER"
        title="Admin dashboard"
        description="Monitor platform activity, manage community reports and users."
      />

      {error && <p className="error">{error}</p>}

      {data && (
        <div className="stats">
          {Object.entries(data).map(([key, value], index) => (
            <div className="stat-card" key={key}>
              <span className="stat-index">0{index + 1}</span>
              <small>{key.replace(/_/g, ' ')}</small>
              <strong>{value}</strong>
              <span className="stat-caption">Platform overview</span>
            </div>
          ))}
        </div>
      )}

      <div className="section-heading">
        <div>
          <span className="eyebrow">MODERATION CENTER</span>
          <h2>Manage reports <span className="count-badge">{reports.length}</span></h2>
        </div>
      </div>

      <div className="panel">
        {reports.length ? reports.map(report => (
          <article className="admin-report" key={report.id}>
            <div className="admin-report-main">
              <div>
                <h3>{report.title}</h3>
                <p>⌖ {report.location_name}</p>
                <p>{report.description}</p>
                <div className="report-meta">
                  <Status>{report.severity}</Status>
                  <Status>{report.status}</Status>
                </div>
              </div>

              <div className="admin-actions">
                {report.status === 'Reported' && (
                  <button
                    className="btn primary-btn small-btn"
                    disabled={busyId === report.id}
                    onClick={() => changeStatus(report, 'Verified')}
                  >
                    {busyId === report.id ? 'Updating...' : '✓ Verify'}
                  </button>
                )}

                {report.status === 'Verified' && (
                  <button
                    className="btn primary-btn small-btn"
                    disabled={busyId === report.id}
                    onClick={() => changeStatus(report, 'Resolved')}
                  >
                    {busyId === report.id ? 'Updating...' : '✓ Resolve'}
                  </button>
                )}

                {report.status === 'Resolved' && <Status>Resolved</Status>}
                <Link className="text-link" to={'/detail/' + report.id}>View ↗</Link>
              </div>
            </div>
          </article>
        )) : (
          <EmptyState title="No reports available" description="Community reports will appear here." />
        )}
      </div>

      <div className="section-heading">
        <div>
          <span className="eyebrow">ACCESS MANAGEMENT</span>
          <h2>Manage users <span className="count-badge">{users.length}</span></h2>
        </div>
      </div>

      <div className="panel">
        {users.length ? users.map(user => (
          <div className="user-row" key={user.id}>
            <div className="user-avatar">{(user.name || 'U').charAt(0).toUpperCase()}</div>
            <div className="user-info">
              <strong>{user.name}</strong>
              <small>{user.email}</small>
            </div>
            <Status>{user.active ? 'Active' : 'Inactive'}</Status>
            <button className="btn secondary-btn small-btn" onClick={() => toggleUser(user)}>
              {user.active ? 'Deactivate' : 'Activate'}
            </button>
          </div>
        )) : <EmptyState title="No users found" description="Registered users will appear here." />}
      </div>
    </Shell>
  );
}

// ======================================
// CREATE REPORT
// ======================================

function ReportForm() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      const formData = new FormData(e.currentTarget);

      const data = await api('/reports', {
        method: 'POST',
        body: formData
      });

      navigate('/detail/' + data.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      <PageHeading
        eyebrow="COMMUNITY CONTRIBUTION"
        title="Report waterlogging"
        description="Provide accurate information to help other people travel safely."
        action={<Link className="btn secondary-btn" to="/reports">← Explore reports</Link>}
      />

      <div className="form-layout">
        <form className="panel report-form" onSubmit={submit}>
          <div className="form-section-title">
            <span>01</span>
            <div>
              <h3>Incident information</h3>
              <p>Describe the road condition.</p>
            </div>
          </div>

          <label>
            Report title
            <input name="title" required maxLength={200} placeholder="e.g. Heavy waterlogging near main road" />
          </label>

          <label>
            Location name
            <input name="location_name" required placeholder="Enter road, area or landmark" />
          </label>

          <label>
            Description
            <textarea name="description" required rows="5" placeholder="Describe the situation, road condition and any important details..." />
          </label>

          <label>
            Severity level
            <select name="severity" required defaultValue="">
              <option value="">Select severity</option>
              {['Low', 'Moderate', 'High', 'Severe'].map(item => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>

          <div className="form-section-title">
            <span>02</span>
            <div>
              <h3>Location coordinates</h3>
              <p>GPS information helps display the report on the map.</p>
            </div>
          </div>

          <div className="form-grid">
            <label>
              Latitude
              <input name="latitude" type="number" step="any" placeholder="e.g. 28.6139" />
            </label>
            <label>
              Longitude
              <input name="longitude" type="number" step="any" placeholder="e.g. 77.2090" />
            </label>
          </div>

          <div className="form-section-title">
            <span>03</span>
            <div>
              <h3>Upload photograph</h3>
              <p>Attach an image of the reported location.</p>
            </div>
          </div>

          <label className="upload-area">
            <span className="upload-icon">↑</span>
            <strong>Choose a photograph</strong>
            <small>JPG, PNG or WEBP</small>
            <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" />
          </label>

          {error && <p className="error">{error}</p>}

          <button className="btn primary-btn full-btn" type="submit" disabled={busy}>
            {busy ? 'Submitting report...' : 'Submit Report →'}
          </button>
        </form>

        <aside className="form-aside">
          <div className="aside-card">
            <span className="eyebrow">REPORTING GUIDE</span>
            <h3>Help make every report useful.</h3>
            <div className="guide-item"><span>01</span><p>Provide a clear location or landmark.</p></div>
            <div className="guide-item"><span>02</span><p>Choose an accurate severity level.</p></div>
            <div className="guide-item"><span>03</span><p>Include a photograph when possible.</p></div>
            <div className="guide-item"><span>04</span><p>Add GPS coordinates to appear on the map.</p></div>
          </div>
        </aside>
      </div>
    </Shell>
  );
}

// ======================================
// COMMUNITY REPORTS
// ======================================

function Reports() {
  const [data, setData] = useState([]);
  const [query, setQuery] = useState('');
  const [severity, setSeverity] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();

    if (query.trim()) params.set('q', query.trim());
    if (severity) params.set('severity', severity);
    if (status) params.set('status', status);

    api('/reports?' + params.toString())
      .then(result => {
        if (!active) return;
        setData(Array.isArray(result) ? result : []);
        setError('');
      })
      .catch(err => {
        if (active) setError(err.message);
      });

    return () => { active = false; };
  }, [query, severity, status]);

  return (
    <Shell>
      <PageHeading
        eyebrow="COMMUNITY NETWORK"
        title="Explore reports"
        description="Discover reported road conditions and community updates."
        action={<Link className="btn primary-btn" to="/report">＋ Report an Issue</Link>}
      />

      <div className="filter-panel">
        <div className="search-field">
          <span>⌕</span>
          <input
            placeholder="Search by location..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>

        <select value={severity} onChange={e => setSeverity(e.target.value)}>
          <option value="">All severity</option>
          {['Low', 'Moderate', 'High', 'Severe'].map(item => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>

        <select value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">All status</option>
          {['Reported', 'Under Review', 'Verified', 'Resolved'].map(item => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="results-label">
        <span>{data.length} REPORTS FOUND</span>
        <Link to="/map" className="text-link">View on map ↗</Link>
      </div>

      <div className="report-grid">
        {data.map(report => (
          <article className="community-card" key={report.id}>
            <div className="community-card-top">
              <span className="location-icon">⌖</span>
              <Status>{report.severity}</Status>
            </div>

            <span className="card-overline">COMMUNITY REPORT #{report.id}</span>
            <h3>{report.title}</h3>
            <p className="card-location">⌖ {report.location_name}</p>

            <div className="community-card-footer">
              <div>
                <small>STATUS</small>
                <Status>{report.status}</Status>
              </div>
              <Link to={'/detail/' + report.id} className="card-arrow">↗</Link>
            </div>

            <small className="reporter">Reported by {report.reporter || 'Community member'}</small>
          </article>
        ))}
      </div>

      {data.length === 0 && !error && (
        <EmptyState
          title="No matching reports"
          description="Try changing your filters or create a new report."
          action={<Link className="btn primary-btn" to="/report">Create report</Link>}
        />
      )}
    </Shell>
  );
}

// ======================================
// REPORT DETAILS
// ======================================

function Detail() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    api('/reports/' + id)
      .then(result => {
        if (active) setReport(result);
      })
      .catch(err => {
        if (active) setError(err.message);
      });

    return () => { active = false; };
  }, [id]);

  return (
    <Shell>
      <PageHeading
        eyebrow="REPORT INFORMATION"
        title="Report details"
        description="View the complete information submitted by the community."
        action={<Link className="btn secondary-btn" to="/reports">← All reports</Link>}
      />

      {error && <p className="error">{error}</p>}

      {!report ? (
        !error && <Loading />
      ) : (
        <div className="detail-layout">
          <div className="panel detail-main">
            <div className="detail-badges">
              <Status>{report.severity}</Status>
              <Status>{report.status}</Status>
            </div>

            <span className="eyebrow">REPORT #{report.id}</span>
            <h2>{report.title}</h2>

            <div className="detail-location">
              <span>⌖</span>
              <div>
                <small>REPORTED LOCATION</small>
                <strong>{report.location_name}</strong>
              </div>
            </div>

            <div className="detail-description">
              <h3>Incident description</h3>
              <p>{report.description}</p>
            </div>

            {report.image_path && (
              <div className="detail-photo-wrap">
                <h3>Uploaded photograph</h3>
                <img
                  className="photo"
                  src={asset(report.image_path)}
                  alt="Reported waterlogged road"
                />
              </div>
            )}
          </div>

          <aside className="detail-aside">
            <div className="panel">
              <span className="eyebrow">LOCATION DATA</span>
              <h3>GPS coordinates</h3>
              <p className="gps-value">
                {report.latitude ?? 'Not supplied'}, {report.longitude ?? 'Not supplied'}
              </p>
              <div className="detail-divider" />
              <small>REPORTED BY</small>
              <strong>{report.reporter || 'Community member'}</strong>
              <div className="detail-divider" />
              <Link className="btn primary-btn full-btn" to="/map">Explore map ↗</Link>
            </div>
          </aside>
        </div>
      )}
    </Shell>
  );
}

// ======================================
// MY REPORTS
// ======================================

function My() {
  const [data, setData] = useState([]);
  const [error, setError] = useState('');

  async function load() {
    try {
      const result = await api('/my/reports');
      setData(Array.isArray(result) ? result : []);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { load(); }, []);

  async function deleteReport(id) {
    if (!window.confirm('Delete this report?')) return;

    try {
      await api('/reports/' + id, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Shell>
      <PageHeading
        eyebrow="YOUR CONTRIBUTIONS"
        title="My reports"
        description="Track and manage the reports you've submitted."
        action={<Link className="btn primary-btn" to="/report">＋ New Report</Link>}
      />

      {error && <p className="error">{error}</p>}

      <div className="report-grid">
        {data.map(report => (
          <article className="community-card" key={report.id}>
            <div className="community-card-top">
              <span className="location-icon">⌖</span>
              <Status>{report.status}</Status>
            </div>

            <span className="card-overline">YOUR REPORT #{report.id}</span>
            <h3>{report.title}</h3>
            <p className="card-location">⌖ {report.location_name}</p>

            <div className="my-card-actions">
              <Link to={'/detail/' + report.id} className="text-link">View details ↗</Link>
              {report.status === 'Reported' && (
                <button className="delete-btn" onClick={() => deleteReport(report.id)}>
                  Delete
                </button>
              )}
            </div>
          </article>
        ))}
      </div>

      {data.length === 0 && !error && (
        <EmptyState
          title="Your journey starts here"
          description="You haven't submitted any reports yet."
          action={<Link className="btn primary-btn" to="/report">Create your first report</Link>}
        />
      )}
    </Shell>
  );
}

// ======================================
// MAP
// ======================================

function MapPage() {
  const [data, setData] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    api('/map/reports')
      .then(result => {
        if (!active) return;

        const reports = Array.isArray(result) ? result : [];

        setData(reports.filter(report =>
          report.latitude !== null &&
          report.longitude !== null &&
          Number.isFinite(Number(report.latitude)) &&
          Number.isFinite(Number(report.longitude))
        ));
      })
      .catch(err => {
        if (active) setError(err.message);
      });

    return () => { active = false; };
  }, []);

  return (
    <Shell>
      <PageHeading
        eyebrow="GEOSPATIAL MONITORING"
        title="Waterlogging map"
        description="Explore reported incidents through their geographical locations."
        action={<Link className="btn primary-btn" to="/report">＋ Add Report</Link>}
      />

      <div className="map-info-bar">
        <div>
          <span className="live-dot" />
          <strong>Community map</strong>
          <small>GPS-enabled incidents</small>
        </div>
        <div className="map-count">
          <strong>{data.length}</strong>
          <small>Mapped reports</small>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="map-wrapper">
        <MapContainer
          center={[20.59, 78.96]}
          zoom={5}
          className="map"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {data.map(report => (
            <Marker
              key={report.id}
              position={[
                Number(report.latitude),
                Number(report.longitude)
              ]}
            >
              <Popup>
                <b>{report.title}</b>
                <br />
                {report.location_name}
                <br />
                {report.severity} · {report.status}
                <br />
                <Link to={'/detail/' + report.id}>View details</Link>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {data.length === 0 && !error && (
        <p className="map-note">No reports with GPS coordinates are available yet.</p>
      )}
    </Shell>
  );
}

// ======================================
// MAIN APP
// ======================================

export default function App() {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('token');

    if (!token) {
      localStorage.removeItem('user');
      return null;
    }

    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      return null;
    }
  });

  function login(data) {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }

  useEffect(() => {
    function handleAuthExpired() {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
    }

    window.addEventListener('auth:expired', handleAuthExpired);

    return () => {
      window.removeEventListener('auth:expired', handleAuthExpired);
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <Routes>
        <Route path="/" element={<Landing />} />

        <Route
          path="/login"
          element={user ? <Navigate to="/dashboard" replace /> : <Auth mode="login" />}
        />

        <Route
          path="/register"
          element={user ? <Navigate to="/dashboard" replace /> : <Auth mode="register" />}
        />

        <Route path="/dashboard" element={
          <Protected><Dashboard /></Protected>
        } />

        <Route path="/admin" element={
          <Protected admin><Admin /></Protected>
        } />

        <Route path="/report" element={
          <Protected><ReportForm /></Protected>
        } />

        <Route path="/reports" element={<Reports />} />

        <Route path="/detail/:id" element={<Detail />} />

        <Route path="/my" element={
          <Protected><My /></Protected>
        } />

        <Route path="/map" element={<MapPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthContext.Provider>
  );
}
