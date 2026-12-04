
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';

function createToken(user) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is missing in .env');
  }

  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// REGISTER
export async function register(req, res) {
  try {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (
      !name ||
      !/^\S+@\S+\.\S+$/.test(email || '') ||
      typeof password !== 'string' ||
      password.length < 8
    ) {
      return res.status(400).json({
        error: 'Enter a valid name, email and password (8+ characters)'
      });
    }

    const existing = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );

    if (existing.rowCount > 0) {
      return res.status(409).json({
        error: 'Email is already registered. Please login.'
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, role`,
      [name, email, passwordHash]
    );

    const user = result.rows[0];
    const token = createToken(user);

    return res.status(201).json({
      message: 'Registration successful',
      user,
      token
    });

  } catch (error) {
    console.error('REGISTER ERROR:', error);

    if (error.code === '23505') {
      return res.status(409).json({
        error: 'Email is already registered'
      });
    }

    return res.status(500).json({
      error: 'Registration failed. Check backend terminal.'
    });
  }
}

// LOGIN
export async function login(req, res) {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (
      !email ||
      typeof password !== 'string' ||
      !password
    ) {
      return res.status(400).json({
        error: 'Email and password are required'
      });
    }

    const result = await pool.query(
      `SELECT id, name, email, password_hash, role, active
       FROM users
       WHERE email = $1`,
      [email]
    );

    const userRecord = result.rows[0];

    if (!userRecord) {
      return res.status(401).json({
        error: 'Invalid email or password'
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      userRecord.password_hash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        error: 'Invalid email or password'
      });
    }

    if (!userRecord.active) {
      return res.status(403).json({
        error: 'Your account is deactivated'
      });
    }

    const user = {
      id: userRecord.id,
      name: userRecord.name,
      email: userRecord.email,
      role: userRecord.role
    };

    const token = createToken(user);

    return res.status(200).json({
      message: 'Login successful',
      user,
      token
    });

  } catch (error) {
    console.error('LOGIN ERROR:', error);

    return res.status(500).json({
      error: 'Login failed. Check backend terminal.'
    });
  }
}

// CURRENT USER
export async function me(req, res) {
  try {
    const result = await pool.query(
      `SELECT id, name, email, role
       FROM users
       WHERE id = $1`,
      [req.user.id]
    );

    if (!result.rowCount) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    return res.json(result.rows[0]);

  } catch (error) {
    console.error('ME ERROR:', error);

    return res.status(500).json({
      error: 'Unable to fetch user'
    });
  }
}
