import mongoose from 'mongoose';
import Teacher from '../models/Teacher.js';
import Course from '../models/Course.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const createTeacher = async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      phone,
      employeeId,
      department,
      qualification,
      experience,
      joiningDate,
      profileImage,
      employmentStatus,
      user,
    } = req.body;

    const normalizedEmail = email.toLowerCase().trim();
    const normalizedEmpId = employeeId.toUpperCase().trim();

    const existing = await Teacher.findOne({
      $or: [{ email: normalizedEmail }, { employeeId: normalizedEmpId }],
    });

    if (existing) {
      const conflictField =
        existing.employeeId === normalizedEmpId ? 'employee ID' : 'email address';
      return res.status(409).json({
        success: false,
        message: `A teacher with this ${conflictField} already exists.`,
      });
    }

    const teacher = await Teacher.create({
      user: user || null,
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      employeeId: normalizedEmpId,
      department,
      qualification: qualification.trim(),
      experience: Number(experience),
      joiningDate: joiningDate || Date.now(),
      profileImage: profileImage?.trim() || '',
      employmentStatus: employmentStatus || 'Active',
    });

    return res.status(201).json({
      success: true,
      message: 'Teacher record created successfully.',
      teacher,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A teacher with this email or employee ID already exists.',
      });
    }
    return next(error);
  }
};

export const getTeachers = async (req, res, next) => {
  try {
    const { search = '', department = '', employmentStatus = '' } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const filter = {};

    if (search.trim()) {
      const pattern = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { fullName: pattern },
        { employeeId: pattern },
        { email: pattern },
      ];
    }

    if (department.trim()) {
      filter.department = department.trim();
    }

    if (employmentStatus.trim()) {
      filter.employmentStatus = employmentStatus.trim();
    }

    const [teachers, total] = await Promise.all([
      Teacher.find(filter)
        .populate('assignedCourses', 'courseName courseCode department semester')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Teacher.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      teachers,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const getTeacherById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid teacher ID format.',
      });
    }

    const teacher = await Teacher.findById(id).populate(
      'assignedCourses',
      'courseName courseCode department semester status'
    );

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher record not found.',
      });
    }

    return res.status(200).json({
      success: true,
      teacher,
    });
  } catch (error) {
    return next(error);
  }
};

export const updateTeacher = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid teacher ID format.',
      });
    }

    const existingTeacher = await Teacher.findById(id);
    if (!existingTeacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher record not found.',
      });
    }

    const {
      fullName,
      email,
      phone,
      employeeId,
      department,
      qualification,
      experience,
      joiningDate,
      profileImage,
      employmentStatus,
    } = req.body;

    const normalizedEmail = email.toLowerCase().trim();
    const normalizedEmpId = employeeId.toUpperCase().trim();

    const duplicate = await Teacher.findOne({
      _id: { $ne: id },
      $or: [{ email: normalizedEmail }, { employeeId: normalizedEmpId }],
    });

    if (duplicate) {
      const conflictField =
        duplicate.employeeId === normalizedEmpId ? 'employee ID' : 'email address';
      return res.status(409).json({
        success: false,
        message: `Another teacher with this ${conflictField} already exists.`,
      });
    }

    existingTeacher.fullName = fullName.trim();
    existingTeacher.email = normalizedEmail;
    existingTeacher.phone = phone.trim();
    existingTeacher.employeeId = normalizedEmpId;
    existingTeacher.department = department;
    existingTeacher.qualification = qualification.trim();
    existingTeacher.experience = Number(experience);
    if (joiningDate) existingTeacher.joiningDate = joiningDate;
    if (profileImage !== undefined) existingTeacher.profileImage = profileImage.trim();
    if (employmentStatus) existingTeacher.employmentStatus = employmentStatus;

    const updatedTeacher = await existingTeacher.save();

    return res.status(200).json({
      success: true,
      message: 'Teacher record updated successfully.',
      teacher: updatedTeacher,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Duplicate email address or employee ID.',
      });
    }
    return next(error);
  }
};

export const deleteTeacher = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid teacher ID format.',
      });
    }

    const deletedTeacher = await Teacher.findByIdAndDelete(id);
    if (!deletedTeacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher record not found.',
      });
    }

    await Course.updateMany(
      { assignedTeachers: id },
      { $pull: { assignedTeachers: id } }
    );

    return res.status(200).json({
      success: true,
      message: 'Teacher record deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};
