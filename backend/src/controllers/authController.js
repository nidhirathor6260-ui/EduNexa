import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { TOKEN_COOKIE_NAME } from '../middleware/authMiddleware.js';

export const PUBLIC_ROLES = ['Student', 'Teacher'];

const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export const formatUser = (user) => ({
  id: user._id,
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  profileImage: user.profileImage,
  status: user.status,
  createdAt: user.createdAt,
});

const getCookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: COOKIE_MAX_AGE_MS,
  };
};

const signAuthToken = (user) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not configured.');
  }

  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

export const register = async (req, res, next) => {
  try {
    const { fullName, email, password, role } = req.body;

    if (role && role === 'Admin') {
      return res.status(403).json({
        success: false,
        message: 'Public registration as Admin is not permitted.',
      });
    }

    const assignedRole = role && PUBLIC_ROLES.includes(role) ? role : 'Student';
    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password,
      role: assignedRole,
    });

    const token = signAuthToken(user);
    res.cookie(TOKEN_COOKIE_NAME, token, getCookieOptions());

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      user: formatUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }
    return next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: `Your account is currently ${user.status}. Please contact an administrator.`,
      });
    }

    const token = signAuthToken(user);
    res.cookie(TOKEN_COOKIE_NAME, token, getCookieOptions());

    return res.status(200).json({
      success: true,
      message: 'Signed in successfully.',
      user: formatUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

export const logout = (req, res) => {
  const { maxAge, ...clearOptions } = getCookieOptions();
  res.clearCookie(TOKEN_COOKIE_NAME, clearOptions);

  return res.status(200).json({
    success: true,
    message: 'Signed out successfully.',
  });
};

export const getMe = (req, res) => {
  return res.status(200).json({
    success: true,
    user: formatUser(req.user),
  });
};
