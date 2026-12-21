// ==========================================
// 1. DEPENDENCIES
// ==========================================
// ★ Import jsonwebtoken to verify incoming user tokens
import jwt from 'jsonwebtoken';

// ==========================================
// 2. AUTHENTICATION GUARD MIDDLEWARE
// ==========================================
// ★ Protect private routes by verifying the Bearer JWT token
export const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // ★ Check if Authorization header exists and starts with 'Bearer '
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Access denied. No authentication token provided.'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    // ★ Decode and verify token using the secret key from .env
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // ★ Attach user payload (id, email, role) to the request object
    req.user = decoded;

    // ★ Pass control to the next controller function
    next();
  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired token. Please log in again.'
    });
  }
};