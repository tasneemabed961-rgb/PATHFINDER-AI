// ==========================================
// 1. DEPENDENCIES
// ==========================================
// Import password hashing, JWT generator, and MySQL pool
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';

const AUTHORIZED_ADMIN_EMAIL = 'mariamzmoussa2003@gmail.com';

// ==========================================
// 2. HELPER: GENERATE JWT TOKEN
// ==========================================
// Sign a 7-day authentication token for a user
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// ==========================================
// 3. REGISTER NEW USER (POST /api/auth/register)
// ==========================================
export const registerUser = async (req, res) => {
  const { fullName, email, password, currentStatus, role, goal, skills } = req.body;

  // Validate required fields
  if (!fullName || !email || !password) {
    return res.status(400).json({ message: 'Full name, email, and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();

  // Assign role properly (admin, employer, or student)
  let assignedRole = 'student';
  if (normalizedEmail === AUTHORIZED_ADMIN_EMAIL) {
    assignedRole = 'admin';
  } else if (role === 'employer' || currentStatus === 'Employer / Company') {
    assignedRole = 'employer';
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Check if email is already registered
    const [existing] = await connection.query('SELECT id FROM users WHERE email = ?', [normalizedEmail]);
    if (existing.length > 0) {
      await connection.rollback();
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    // Hash password securely using bcryptjs
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Insert new user record into users table with assigned role
    const [result] = await connection.query(
      `INSERT INTO users (full_name, email, password_hash, role, current_status, career_goal)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        fullName.trim(),
        normalizedEmail,
        passwordHash,
        assignedRole,
        currentStatus || (assignedRole === 'employer' ? 'Employer / Company' : 'University Student'),
        goal || (assignedRole === 'employer' ? 'Post a Job' : 'Improve My Skills')
      ]
    );

    const newUserId = result.insertId;

    // Insert initial suggested skills if provided (for students)
    if (assignedRole !== 'employer' && Array.isArray(skills) && skills.length > 0) {
      for (const sk of skills) {
        const skillName = typeof sk === 'string' ? sk : sk.name;
        const skillLevel = typeof sk === 'object' && sk.level ? sk.level : 'Beginner';
        if (skillName) {
          await connection.query(
            'INSERT INTO user_skills (user_id, name, level) VALUES (?, ?, ?)',
            [newUserId, skillName, skillLevel]
          );
        }
      }
    }

    await connection.commit();

    // Generate JWT token and return user profile payload
    const token = generateToken({ id: newUserId, email: normalizedEmail, role: assignedRole });

    res.status(201).json({
      message: 'Account created successfully!',
      token,
      user: {
        id: newUserId,
        fullName: fullName.trim(),
        email: normalizedEmail,
        role: assignedRole,
        currentStatus: currentStatus || (assignedRole === 'employer' ? 'Employer / Company' : 'University Student'),
        goal: goal || (assignedRole === 'employer' ? 'Post a Job' : 'Improve My Skills'),
        skills: assignedRole !== 'employer' && Array.isArray(skills) ? skills : []
      }
    });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ message: 'Registration failed.', error: error.message });
  } finally {
    connection.release();
  }
};

// ==========================================
// 4. LOGIN EXISTING USER (POST /api/auth/login)
// ==========================================
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();

    // Find user by email
    const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [normalizedEmail]);
    if (users.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const user = users[0];

    // Compare entered password with stored bcrypt hash
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // Ensure the authorized admin email always holds admin privileges in MySQL
    let effectiveRole = user.role || 'student';
    if (normalizedEmail === AUTHORIZED_ADMIN_EMAIL && effectiveRole !== 'admin') {
      effectiveRole = 'admin';
      await pool.query('UPDATE users SET role = ? WHERE id = ?', ['admin', user.id]);
    }

    // Fetch user's relational profile collections
    const [skills] = await pool.query('SELECT id, name, level FROM user_skills WHERE user_id = ?', [user.id]);
    const [interestsRows] = await pool.query('SELECT interest_name FROM user_interests WHERE user_id = ?', [user.id]);
    const [educations] = await pool.query(
      'SELECT id, institution, degree, graduation_year AS year, proof_name AS proofName FROM user_educations WHERE user_id = ?',
      [user.id]
    );
    const [credentials] = await pool.query(
      'SELECT id, type, title, issuer, year, proof_name AS proofName FROM user_credentials WHERE user_id = ?',
      [user.id]
    );

    const token = generateToken({ id: user.id, email: user.email, role: effectiveRole });

    res.status(200).json({
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: effectiveRole,
        currentStatus: user.current_status,
        fieldOfStudy: user.field_of_study,
        goal: user.career_goal,
        careerGoal: user.career_goal,
        bio: user.bio || '',
        profilePicture: user.profile_picture || '',
        completionPercentage: user.completion_percentage,
        skills,
        interests: interestsRows.map((row) => row.interest_name),
        educations,
        credentials
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Login failed.', error: error.message });
  }
};