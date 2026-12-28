import User from '../models/User.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import { formatUser } from './authController.js';

export const getProfile = async (req, res, next) => {
  try {
    let academicProfile = null;

    if (req.user.role === 'Student') {
      academicProfile = await Student.findOne({
        $or: [{ user: req.user._id }, { email: req.user.email }],
      });
    } else if (req.user.role === 'Teacher') {
      academicProfile = await Teacher.findOne({
        $or: [{ user: req.user._id }, { email: req.user.email }],
      }).populate('assignedCourses', 'courseName courseCode department semester');
    }

    return res.status(200).json({
      success: true,
      user: formatUser(req.user),
      academicProfile,
    });
  } catch (error) {
    return next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { fullName, phone, address, qualification } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (fullName && fullName.trim().length >= 2) {
      user.fullName = fullName.trim();
      await user.save();
    }

    let academicProfile = null;

    if (user.role === 'Student') {
      const student = await Student.findOne({
        $or: [{ user: user._id }, { email: user.email }],
      });
      if (student) {
        if (fullName && fullName.trim().length >= 2) {
          student.fullName = fullName.trim();
        }
        if (phone !== undefined) student.phone = phone.trim();
        if (address !== undefined) student.address = address.trim();
        academicProfile = await student.save();
      }
    } else if (user.role === 'Teacher') {
      const teacher = await Teacher.findOne({
        $or: [{ user: user._id }, { email: user.email }],
      });
      if (teacher) {
        if (fullName && fullName.trim().length >= 2) {
          teacher.fullName = fullName.trim();
        }
        if (phone !== undefined) teacher.phone = phone.trim();
        if (qualification !== undefined) {
          teacher.qualification = qualification.trim();
        }
        academicProfile = await teacher.save();
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: formatUser(user),
      academicProfile,
    });
  } catch (error) {
    return next(error);
  }
};

export const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid image file (PNG, JPG, WEBP up to 2MB).',
      });
    }

    const imageUrl = `/uploads/profiles/${req.file.filename}`;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { profileImage: imageUrl },
      { new: true }
    );

    if (user.role === 'Student') {
      await Student.updateOne(
        { $or: [{ user: user._id }, { email: user.email }] },
        { $set: { profileImage: imageUrl } }
      );
    } else if (user.role === 'Teacher') {
      await Teacher.updateOne(
        { $or: [{ user: user._id }, { email: user.email }] },
        { $set: { profileImage: imageUrl } }
      );
    }

    return res.status(200).json({
      success: true,
      message: 'Profile image updated successfully.',
      profileImage: imageUrl,
      user: formatUser(user),
    });
  } catch (error) {
    return next(error);
  }
};
