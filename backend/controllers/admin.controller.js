
import { users, reports } from '../data/store.js';

// ADMIN DASHBOARD
export async function overview(req, res) {
  res.json({
    users: users.length,
    reports: reports.length,
    pending: reports.filter(r => r.status === 'Reported').length,
    verified: reports.filter(r => r.status === 'Verified').length,
    resolved: reports.filter(r => r.status === 'Resolved').length
  });
}

// GET ALL USERS
export async function usersList(req, res) {
  res.json(
    users.map(({ id, name, email, role, active }) => ({
      id, name, email, role, active
    }))
  );
}

// ACTIVATE / DEACTIVATE USER
export async function setUser(req, res) {
  const user = users.find(
    u => u.id === Number(req.params.id) && u.role !== 'admin'
  );

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  user.active = !!req.body.active;

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    active: user.active
  });
}


import { users, reports } from '../data/store.js';

// Add this function to your existing controller
export async function updateReportStatus(req, res) {
  const { status } = req.body;

  if (!['Verified', 'Resolved'].includes(status)) {
    return res.status(400).json({
      error: 'Invalid report status'
    });
  }

  const report = reports.find(
    r => r.id === Number(req.params.id)
  );

  if (!report) {
    return res.status(404).json({
      error: 'Report not found'
    });
  }

  if (report.status === 'Resolved') {
    return res.status(400).json({
      error: 'This report is already resolved'
    });
  }

  if (
    (status === 'Verified' && report.status !== 'Reported') ||
    (status === 'Resolved' && report.status !== 'Verified')
  ) {
    return res.status(400).json({
      error: 'Invalid status transition'
    });
  }

  report.status = status;
  report.updated_at = new Date().toISOString();

  res.json({
    message: 'Report status updated',
    report
  });
}

