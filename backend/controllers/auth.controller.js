
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { users } from '../data/store.js';

// Temporary user storage (no database)
// Create admin account for demo
const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD;
console.log('ADMIN EMAIL:', adminEmail);
console.log('ADMIN PASSWORD EXISTS:', !!adminPassword);
console.log('ADMIN USERS:', users.map(u => u.email));
if (adminEmail && adminPassword && !users.some(u => u.email === adminEmail)) {
  users.push({
    id: Date.now(),
    name: 'RainRoute Admin',
    email: adminEmail,
    password_hash: await bcrypt.hash(adminPassword, 10),
    role: 'admin',
    active: true
  });

  console.log('Admin account created successfully');
}

function createToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET || 'rainroute-secret',
    { expiresIn: '7d' }
  );
}

// REGISTER
export async function register(req, res) {
  try {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!name || !/^\S+@\S+\.\S+$/.test(email || '') ||
        typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ error: 'Enter valid details. Password must be 8+ characters.' });
    }

    const existing = users.find(user => user.email === email);

    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = {
      id: Date.now(),
      name,
      email,
      password_hash: passwordHash,
      role: 'user',
      active: true
    };

    users.push(user);

    const token = createToken(user);

    res.status(201).json({
      message: 'Registration successful',
      user: { id: user.id, name, email, role: user.role },
      token
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Registration failed' });
  }
}

// LOGIN
export async function login(req, res) {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    const user = users.find(user => user.email === email);

    if (!user || !(await bcrypt.compare(password || '', user.password_hash))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (!user.active) {
      return res.status(403).json({ error: 'Account deactivated' });
    }

    const token = createToken(user);

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      token
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Login failed' });
  }
}

// CURRENT USER
export async function me(req, res) {
  const user = users.find(user => user.id === req.user.id);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  });
}
