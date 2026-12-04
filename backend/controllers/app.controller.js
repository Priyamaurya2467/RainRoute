
import { reports } from '../data/store.js';

// GET ALL REPORTS
export async function list(req, res) {
  let result = [...reports];

  if (req.query.q) {
    const q = req.query.q.toLowerCase();
    result = result.filter(r =>
      r.title.toLowerCase().includes(q) ||
      r.location_name.toLowerCase().includes(q)
    );
  }

  if (req.query.severity) {
    result = result.filter(r => r.severity === req.query.severity);
  }

  if (req.query.status) {
    result = result.filter(r => r.status === req.query.status);
  }

  result.sort((a, b) =>
    req.query.sort === 'oldest'
      ? new Date(a.created_at) - new Date(b.created_at)
      : new Date(b.created_at) - new Date(a.created_at)
  );

  res.json(result);
}

// GET SINGLE REPORT
export async function detail(req, res) {
  const report = reports.find(r => r.id === Number(req.params.id));

  if (!report) {
    return res.status(404).json({ error: 'Report not found' });
  }

  res.json(report);
}

// CREATE REPORT
export async function create(req, res) {
  const {
    title, description, location_name,
    severity, latitude, longitude
  } = req.body;

  if (
    !title?.trim() ||
    !description?.trim() ||
    !location_name?.trim() ||
    !['Low', 'Moderate', 'High', 'Severe'].includes(severity)
  ) {
    return res.status(400).json({
      error: 'Please complete all required fields'
    });
  }

  const lat = latitude === '' || latitude == null ? null : Number(latitude);
  const lng = longitude === '' || longitude == null ? null : Number(longitude);

  if (
    (lat === null) !== (lng === null) ||
    (lat !== null &&
      (!Number.isFinite(lat) || lat < -90 || lat > 90 ||
       lng < -180 || lng > 180))
  ) {
    return res.status(400).json({
      error: 'Provide valid latitude and longitude together'
    });
  }

  const user = req.user;

  const report = {
    id: Date.now(),
    user_id: user.id,
    reporter: user.name,
    title: title.trim(),
    description: description.trim(),
    location_name: location_name.trim(),
    severity,
    status: 'Reported',
    latitude: lat,
    longitude: lng,
    image_path: req.file ? `/uploads/${req.file.filename}` : null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  reports.push(report);

  res.status(201).json(report);
}

// MY REPORTS
export async function mine(req, res) {
  const result = reports.filter(r => r.user_id === req.user.id);
  res.json(result);
}

// DASHBOARD
export async function dashboard(req, res) {
  const mine = reports.filter(r => r.user_id === req.user.id);

  res.json({
    stats: {
      total: mine.length,
      active: mine.filter(r => r.status !== 'Resolved').length,
      resolved: mine.filter(r => r.status === 'Resolved').length
    },
    recent: mine.slice()
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 5)
      .map(r => ({
        id: r.id,
        title: r.title,
        status: r.status
      }))
  });
}

// UPDATE REPORT
export async function update(req, res) {
  const report = reports.find(r =>
    r.id === Number(req.params.id) &&
    r.user_id === req.user.id &&
    r.status === 'Reported'
  );

  if (!report) {
    return res.status(404).json({
      error: 'Report not found, not yours, or locked after review'
    });
  }

  const { title, description, location_name, severity } = req.body;

  if (severity && !['Low', 'Moderate', 'High', 'Severe'].includes(severity)) {
    return res.status(400).json({ error: 'Invalid severity' });
  }

  if (title !== undefined) report.title = title.trim();
  if (description !== undefined) report.description = description.trim();
  if (location_name !== undefined) report.location_name = location_name.trim();
  if (severity) report.severity = severity;

  report.updated_at = new Date().toISOString();

  res.json(report);
}

// DELETE REPORT
export async function remove(req, res) {
  const index = reports.findIndex(r =>
    r.id === Number(req.params.id) &&
    r.user_id === req.user.id &&
    r.status === 'Reported'
  );

  if (index === -1) {
    return res.status(404).json({
      error: 'Report not found, not yours, or locked after review'
    });
  }

  reports.splice(index, 1);

  res.json({ deleted: true });
}

// MAP REPORTS
export async function mapReports(req, res) {
  const result = reports.filter(r =>
    r.latitude !== null && r.longitude !== null
  );

  res.json(result);
}
