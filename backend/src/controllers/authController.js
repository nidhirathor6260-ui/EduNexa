import User from '../models/User.js';

export const PUBLIC_ROLES = ['Student', 'Teacher'];

export const formatUser = (user) => ({
  id: user._id,
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  profileImage: user.profileImage,
  status: user.status,
  createdAt: user.createdAt,
});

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
