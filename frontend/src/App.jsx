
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

// ======================================
// AUTH CONTEXT
// ======================================

const AuthContext = createContext(null);

function useAuth() {
  return useContext(AuthContext);
}

// ======================================
// COMMON LAYOUT
// ======================================

function Shell({ children }) {
  const { user, logout } = useAuth();

  return (
    <>
      <header>
        <Link className="brand" to="/">
          RainRoute
        </Link>

        <nav>
          <Link to="/reports">Reports</Link>
          <Link to="/map">Map</Link>

          {user ? (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/my">My Reports</Link>

              {user.role === 'admin' && (
                <Link to="/admin">Admin</Link>
              )}

              <button
                className="link"
                onClick={logout}
                type="button"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>

              <Link className="btn small" to="/register">
                Register
              </Link>
            </>
          )}
        </nav>
      </header>

      <main>{children}</main>

      <footer>
        RainRoute · Report waterlogged roads, explore community
        reports and help make journeys safer.
      </footer>
    </>
  );
}

// ======================================
// LANDING PAGE
// ======================================

function Landing() {
  return (
    <Shell>
      <section className="hero">
        <div>
          <small className="eyebrow">
            COMMUNITY · SAFETY · TECHNOLOGY
          </small>

          <h1>RainRoute</h1>

          <p>
            Report waterlogged roads, explore community reports
            and help make journeys safer.
          </p>

          <Link className="btn" to="/register">
            Get started
          </Link>

          {' '}

          <Link className="btn ghost" to="/login">
            Login
          </Link>
        </div>

        <div className="heroart">
          <div className="symbol">✚</div>

          <h3>Simple tools. Meaningful impact.</h3>

          <p>Designed for people, wherever they are.</p>
        </div>
      </section>

      <h2>How it works</h2>

      <div className="cards">
        <article>
          <b>01</b>
          <h3>Create an account</h3>
          <p>
            Register securely and access your personal workspace.
          </p>
        </article>

        <article>
          <b>02</b>
          <h3>Report waterlogging</h3>
          <p>
            Submit location details and information about flooded roads.
          </p>
        </article>

        <article>
          <b>03</b>
          <h3>Stay informed</h3>
          <p>
            Explore community reports and road conditions.
          </p>
        </article>
      </div>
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

    if (
      mode === 'register' &&
      form.password !== form.confirm
    ) {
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

      navigate('/dashboard', {
        replace: true
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      <div className="panel auth">
        <h1>
          {mode === 'login' ? 'Login' : 'Create account'}
        </h1>

        <form onSubmit={submit}>
          {mode === 'register' && (
            <input
              required
              value={form.name}
              placeholder="Full name"
              onChange={e =>
                setForm({
                  ...form,
                  name: e.target.value
                })
              }
            />
          )}

          <input
            required
            type="email"
            value={form.email}
            placeholder="Email"
            onChange={e =>
              setForm({
                ...form,
                email: e.target.value
              })
            }
          />

          <input
            required
            minLength={8}
            type="password"
            value={form.password}
            placeholder="Password (8+ characters)"
            onChange={e =>
              setForm({
                ...form,
                password: e.target.value
              })
            }
          />

          {mode === 'register' && (
            <input
              required
              type="password"
              value={form.confirm}
              placeholder="Confirm password"
              onChange={e =>
                setForm({
                  ...form,
                  confirm: e.target.value
                })
              }
            />
          )}

          {error && (
            <p className="error">{error}</p>
          )}

          <button
            className="btn"
            disabled={busy}
            type="submit"
          >
            {busy
              ? 'Please wait...'
              : mode === 'login'
                ? 'Login'
                : 'Register'}
          </button>
        </form>
      </div>
    </Shell>
  );
}

// ======================================
// PROTECTED ROUTES
// ======================================

function Protected({ children, admin = false }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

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

    return () => {
      active = false;
    };
  }, []);

  return (
    <Shell>
      <h1>Dashboard</h1>

      {error && <p className="error">{error}</p>}

      {!data ? (
        <p>Loading dashboard...</p>
      ) : (
        <>
          <div className="stats">
            {Object.entries(data.stats || {}).map(
              ([key, value]) => (
                <div className="stat" key={key}>
                  <small>{key}</small>
                  <strong>{value ?? 0}</strong>
                </div>
              )
            )}
          </div>

          <div className="panel">
            <h2>Recent reports</h2>

            {data.recent?.length ? (
              data.recent.map(report => (
                <p key={report.id}>
                  <Link to={'/detail/' + report.id}>
                    {report.title}
                  </Link>
                  {' · '}
                  {report.status}
                </p>
              ))
            ) : (
              <p>No recent reports.</p>
            )}

            <Link className="btn" to="/report">
              Create a report
            </Link>

            {' '}

            <Link className="btn ghost" to="/map">
              View map
            </Link>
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

  useEffect(() => {
    load();
  }, []);

  async function toggleUser(user) {
    try {
      await api('/admin/users/' + user.id, {
        method: 'PATCH',
        body: JSON.stringify({
          active: !user.active
        })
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
      <h1>Admin dashboard</h1>

      {error && <p className="error">{error}</p>}

      {data && (
        <div className="stats">
          {Object.entries(data).map(([key, value]) => (
            <div className="stat" key={key}>
              <small>{key}</small>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
      )}

      <div className="panel">
        <h2>Manage reports</h2>

        {reports.map(report => (
          <article key={report.id}>
            <h3>{report.title}</h3>

            <p>{report.location_name}</p>
            <p>{report.description}</p>

            <p>
              Severity: {report.severity}
              {' · '}
              Status: <strong>{report.status}</strong>
            </p>

            {report.status === 'Reported' && (
              <button
                className="btn small"
                disabled={busyId === report.id}
                onClick={() => changeStatus(report, 'Verified')}
              >
                {busyId === report.id ? 'Updating...' : 'Verify'}
              </button>
            )}

            {report.status === 'Verified' && (
              <button
                className="btn small"
                disabled={busyId === report.id}
                onClick={() => changeStatus(report, 'Resolved')}
              >
                {busyId === report.id
                  ? 'Updating...'
                  : 'Mark as Resolved'}
              </button>
            )}

            {report.status === 'Resolved' && (
              <p>Issue resolved successfully.</p>
            )}

            <hr />
          </article>
        ))}

        {reports.length === 0 && (
          <p>No reports submitted yet.</p>
        )}
      </div>

      <div className="panel">
        <h2>Manage users</h2>

        {users.map(user => (
          <p key={user.id}>
            {user.name} · {user.email}

            {' '}

            <button
              className="btn small"
              type="button"
              onClick={() => toggleUser(user)}
            >
              {user.active ? 'Deactivate' : 'Activate'}
            </button>
          </p>
        ))}

        {users.length === 0 && <p>No users found.</p>}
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
      <h1>Report waterlogging</h1>

      <form className="panel" onSubmit={submit}>
        <input
          name="title"
          required
          maxLength={200}
          placeholder="Report title"
        />

        <input
          name="location_name"
          required
          placeholder="Location name"
        />

        <textarea
          name="description"
          required
          placeholder="Description"
        />

        <select
          name="severity"
          required
          defaultValue=""
        >
          <option value="">Select severity</option>

          {['Low', 'Moderate', 'High', 'Severe'].map(item => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <input
          name="latitude"
          type="number"
          step="any"
          placeholder="Latitude (optional)"
        />

        <input
          name="longitude"
          type="number"
          step="any"
          placeholder="Longitude (optional)"
        />

        <input
          name="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
        />

        {error && <p className="error">{error}</p>}

        <button
          className="btn"
          type="submit"
          disabled={busy}
        >
          {busy ? 'Submitting...' : 'Submit report'}
        </button>
      </form>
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

    return () => {
      active = false;
    };
  }, [query, severity, status]);

  return (
    <Shell>
      <h1>Community reports</h1>

      <div className="filters">
        <input
          placeholder="Search location"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />

        <select
          value={severity}
          onChange={e => setSeverity(e.target.value)}
        >
          <option value="">All severity</option>

          {['Low', 'Moderate', 'High', 'Severe'].map(item => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={e => setStatus(e.target.value)}
        >
          <option value="">All status</option>

          {['Reported', 'Under Review', 'Verified', 'Resolved'].map(item => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="cards">
        {data.map(report => (
          <article key={report.id}>
            <span className="pill">
              {report.severity} · {report.status}
            </span>

            <h3>
              <Link to={'/detail/' + report.id}>
                {report.title}
              </Link>
            </h3>

            <p>{report.location_name}</p>

            <small>Reported by: {report.reporter || 'Community member'}</small>
          </article>
        ))}
      </div>

      {data.length === 0 && !error && (
        <p>No reports found.</p>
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

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <Shell>
      {error && <p className="error">{error}</p>}

      {!report ? (
        !error && <p>Loading report...</p>
      ) : (
        <div className="panel">
          <span className="pill">
            {report.severity} · {report.status}
          </span>

          <h1>{report.title}</h1>

          <h3>{report.location_name}</h3>

          <p>{report.description}</p>

          {report.image_path && (
            <img
              className="photo"
              src={asset(report.image_path)}
              alt="Reported waterlogged road"
            />
          )}

          <p>
            GPS: {report.latitude ?? 'Not supplied'},
            {' '}
            {report.longitude ?? 'Not supplied'}
          </p>

          <p>
            Reported by: {report.reporter || 'Community member'}
          </p>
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

  useEffect(() => {
    load();
  }, []);

  async function deleteReport(id) {
    if (!window.confirm('Delete this report?')) {
      return;
    }

    try {
      await api('/reports/' + id, {
        method: 'DELETE'
      });

      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Shell>
      <h1>My reports</h1>

      {error && <p className="error">{error}</p>}

      <div className="cards">
        {data.map(report => (
          <article key={report.id}>
            <h3>{report.title}</h3>

            <p>{report.location_name}</p>
            <p>{report.status}</p>

            <Link to={'/detail/' + report.id}>
              View details
            </Link>

            {' '}

            {report.status === 'Reported' && (
              <button
                className="btn small"
                type="button"
                onClick={() => deleteReport(report.id)}
              >
                Delete
              </button>
            )}
          </article>
        ))}
      </div>

      {data.length === 0 && !error && (
        <p>You haven't submitted any reports yet.</p>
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

        setData(
          reports.filter(report =>
            Number.isFinite(Number(report.latitude)) &&
            Number.isFinite(Number(report.longitude)) &&
            report.latitude !== null &&
            report.longitude !== null
          )
        );
      })
      .catch(err => {
        if (active) setError(err.message);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <Shell>
      <h1>Waterlogging map</h1>

      <p>Only reports with GPS coordinates are shown.</p>

      {error && <p className="error">{error}</p>}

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

              <Link to={'/detail/' + report.id}>
                View details
              </Link>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {data.length === 0 && !error && (
        <p>No reports with GPS coordinates are available.</p>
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
      return JSON.parse(
        localStorage.getItem('user') || 'null'
      );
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
      setUser(null);
    }

    window.addEventListener(
      'auth:expired',
      handleAuthExpired
    );

    return () => {
      window.removeEventListener(
        'auth:expired',
        handleAuthExpired
      );
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, login, logout }}
    >
      <Routes>
        <Route path="/" element={<Landing />} />

        <Route
          path="/login"
          element={
            user
              ? <Navigate to="/dashboard" replace />
              : <Auth mode="login" />
          }
        />

        <Route
          path="/register"
          element={
            user
              ? <Navigate to="/dashboard" replace />
              : <Auth mode="register" />
          }
        />

        <Route
          path="/dashboard"
          element={
            <Protected>
              <Dashboard />
            </Protected>
          }
        />

        <Route
          path="/admin"
          element={
            <Protected admin>
              <Admin />
            </Protected>
          }
        />

        <Route
          path="/report"
          element={
            <Protected>
              <ReportForm />
            </Protected>
          }
        />

        <Route
          path="/reports"
          element={<Reports />}
        />

        <Route
          path="/detail/:id"
          element={<Detail />}
        />

        <Route
          path="/my"
          element={
            <Protected>
              <My />
            </Protected>
          }
        />

        <Route
          path="/map"
          element={<MapPage />}
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </AuthContext.Provider>
  );
}
