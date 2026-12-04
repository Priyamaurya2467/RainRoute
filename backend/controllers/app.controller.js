
import { pool } from '../config/db.js';

// GET ALL REPORTS (Public)
export async function list(req, res) {
  try {
    const values = [];
    const conditions = [];

    if (req.query.q) {
      values.push(`%${req.query.q}%`);
      conditions.push(
        `(r.location_name ILIKE $${values.length} OR r.title ILIKE $${values.length})`
      );
    }

    if (req.query.severity) {
      values.push(req.query.severity);
      conditions.push(`r.severity = $${values.length}`);
    }

    if (req.query.status) {
      values.push(req.query.status);
      conditions.push(`r.status = $${values.length}`);
    }

    const query = `
      SELECT r.*, u.name AS reporter
      FROM road_reports r
      JOIN users u ON u.id = r.user_id
      ${conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''}
      ORDER BY r.created_at ${req.query.sort === 'oldest' ? 'ASC' : 'DESC'}
    `;

    const result = await pool.query(query, values);
    res.json(result.rows);

  } catch (error) {
    console.error('LIST REPORTS ERROR:', error);
    res.status(500).json({ error: 'Unable to fetch reports' });
  }
}


// GET SINGLE REPORT (Public)
export async function detail(req, res) {
  try {
    const result = await pool.query(
      `SELECT r.*, u.name AS reporter
       FROM road_reports r
       JOIN users u ON u.id = r.user_id
       WHERE r.id = $1`,
      [req.params.id]
    );

    if (!result.rowCount) {
      return res.status(404).json({ error: 'Report not found' });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error('REPORT DETAIL ERROR:', error);
    res.status(500).json({ error: 'Unable to fetch report' });
  }
}


// CREATE REPORT (Protected)
export async function create(req, res) {
  try {
    const {
      title,
      description,
      location_name,
      severity,
      latitude,
      longitude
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

    const lat =
      latitude === '' || latitude == null
        ? null
        : Number(latitude);

    const lng =
      longitude === '' || longitude == null
        ? null
        : Number(longitude);

    if (
      (lat === null) !== (lng === null) ||
      (lat !== null &&
        (!Number.isFinite(lat) ||
          lat < -90 ||
          lat > 90 ||
          lng < -180 ||
          lng > 180))
    ) {
      return res.status(400).json({
        error: 'Provide valid latitude and longitude together'
      });
    }

    const imagePath = req.file
      ? `/uploads/${req.file.filename}`
      : null;

    const result = await pool.query(
      `INSERT INTO road_reports
       (user_id, title, description, location_name, severity,
        latitude, longitude, image_path)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       RETURNING *`,
      [
        req.user.id,
        title.trim(),
        description.trim(),
        location_name.trim(),
        severity,
        lat,
        lng,
        imagePath
      ]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {
    console.error('CREATE REPORT ERROR:', error);
    res.status(500).json({ error: 'Unable to create report' });
  }
}


// GET LOGGED-IN USER REPORTS
export async function mine(req, res) {
  try {
    const result = await pool.query(
      `SELECT *
       FROM road_reports
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    res.json(result.rows);

  } catch (error) {
    console.error('MY REPORTS ERROR:', error);
    res.status(500).json({ error: 'Unable to fetch your reports' });
  }
}


// USER DASHBOARD
export async function dashboard(req, res) {
  try {
    const stats = await pool.query(
      `SELECT
         COUNT(*)::int AS total,
         COUNT(*) FILTER (
           WHERE status <> 'Resolved'
         )::int AS active,
         COUNT(*) FILTER (
           WHERE status = 'Resolved'
         )::int AS resolved
       FROM road_reports
       WHERE user_id = $1`,
      [req.user.id]
    );

    const recent = await pool.query(
      `SELECT id, title, status
       FROM road_reports
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 5`,
      [req.user.id]
    );

    res.json({
      stats: stats.rows[0],
      recent: recent.rows
    });

  } catch (error) {
    console.error('DASHBOARD ERROR:', error);
    res.status(500).json({ error: 'Unable to load dashboard' });
  }
}


// UPDATE REPORT (Only before review)
export async function update(req, res) {
  try {
    const {
      title,
      description,
      location_name,
      severity
    } = req.body;

    if (
      severity &&
      !['Low', 'Moderate', 'High', 'Severe'].includes(severity)
    ) {
      return res.status(400).json({ error: 'Invalid severity' });
    }

    const result = await pool.query(
      `UPDATE road_reports
       SET
         title = COALESCE($1, title),
         description = COALESCE($2, description),
         location_name = COALESCE($3, location_name),
         severity = COALESCE($4, severity),
         updated_at = NOW()
       WHERE id = $5
         AND user_id = $6
         AND status = 'Reported'
       RETURNING *`,
      [
        title?.trim() || null,
        description?.trim() || null,
        location_name?.trim() || null,
        severity || null,
        req.params.id,
        req.user.id
      ]
    );

    if (!result.rowCount) {
      return res.status(404).json({
        error: 'Report not found, not yours, or locked after review'
      });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error('UPDATE REPORT ERROR:', error);
    res.status(500).json({ error: 'Unable to update report' });
  }
}


// DELETE REPORT (Only before review)
export async function remove(req, res) {
  try {
    const result = await pool.query(
      `DELETE FROM road_reports
       WHERE id = $1
         AND user_id = $2
         AND status = 'Reported'
       RETURNING id`,
      [req.params.id, req.user.id]
    );

    if (!result.rowCount) {
      return res.status(404).json({
        error: 'Report not found, not yours, or locked after review'
      });
    }

    res.json({ deleted: true });

  } catch (error) {
    console.error('DELETE REPORT ERROR:', error);
    res.status(500).json({ error: 'Unable to delete report' });
  }
}

// GET REPORTS FOR MAP
export async function mapReports(req, res) {
  try {
    const result = await pool.query(
      `SELECT
         id,
         title,
         description,
         location_name,
         severity,
         status,
         latitude,
         longitude,
         image_path,
         created_at
       FROM road_reports
       WHERE latitude IS NOT NULL
         AND longitude IS NOT NULL
       ORDER BY created_at DESC`
    );

    res.json(result.rows);

  } catch (error) {
    console.error('MAP REPORTS ERROR:', error);
    res.status(500).json({
      error: 'Unable to fetch map reports'
    });
  }
}
