
import jwt from 'jsonwebtoken';

export function auth(req, res, next) {
  const authorization = req.headers.authorization || '';

  const match = authorization.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    return res.status(401).json({
      error: 'Authentication token is required'
    });
  }

  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is missing');
    }

    const decoded = jwt.verify(
      match[1].trim(),
      process.env.JWT_SECRET
    );

    req.user = decoded;

    next();

  } catch (error) {
    console.error('TOKEN VERIFICATION ERROR:', error.message);

    return res.status(401).json({
      error: 'Invalid or expired token'
    });
  }
}

export function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({
      error: 'Admin access required'
    });
  }

  next();
}
