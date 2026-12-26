import mongoose from 'mongoose';
import Student from '../models/Student.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const createStudent = async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      phone,
      rollNumber,
      dateOfBirth,
      gender,
      address,
      department,
      course,
      semester,
      admissionDate,
      profileImage,
      enrollmentStatus,
      user,
    } = req.body;

    const normalizedEmail = email.toLowerCase().trim();
    const normalizedRoll = rollNumber.toUpperCase().trim();

    const existing = await Student.findOne({
      $or: [{ email: normalizedEmail }, { rollNumber: normalizedRoll }],
    });

    if (existing) {
      const conflictField =
        existing.rollNumber === normalizedRoll ? 'roll number' : 'email address';
      return res.status(409).json({
        success: false,
        message: `A student with this ${conflictField} already exists.`,
      });
    }

    const student = await Student.create({
      user: user || null,
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      rollNumber: normalizedRoll,
      dateOfBirth,
      gender,
      address: address.trim(),
      department,
      course,
      semester: Number(semester),
      admissionDate: admissionDate || Date.now(),
      profileImage: profileImage?.trim() || '',
      enrollmentStatus: enrollmentStatus || 'Active',
    });

    return res.status(201).json({
      success: true,
      message: 'Student record created successfully.',
      student,
    });
  } catch (error) {
    if (error.code === 11000) {
      const key = Object.keys(error.keyPattern || {})[0] || 'record';
      return res.status(409).json({
        success: false,
        message: `A student with this ${key} already exists.`,
      });
    }
    return next(error);
  }
};

export const getStudents = async (req, res, next) => {
  try {
    const {
      search = '',
      department = '',
      semester = '',
      enrollmentStatus = '',
    } = req.query;

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const filter = {};

    if (search.trim()) {
      const pattern = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { fullName: pattern },
        { rollNumber: pattern },
        { email: pattern },
      ];
    }

    if (department.trim()) {
      filter.department = department.trim();
    }

    if (semester !== '' && !Number.isNaN(Number(semester))) {
      filter.semester = Number(semester);
    }

    if (enrollmentStatus.trim()) {
      filter.enrollmentStatus = enrollmentStatus.trim();
    }

    const [students, total] = await Promise.all([
      Student.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Student.countDocuments(filter),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return res.status(200).json({
      success: true,
      students,
      pagination: {
        total,
        page,
        limit,
        totalPages,
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const getStudentById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid student ID format.',
      });
    }

    const student = await Student.findById(id).populate('user', 'fullName email role status');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student record not found.',
      });
    }

    return res.status(200).json({
      success: true,
      student,
    });
  } catch (error) {
    return next(error);
  }
};

export const updateStudent = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid student ID format.',
      });
    }

    const existingStudent = await Student.findById(id);
    if (!existingStudent) {
      return res.status(404).json({
        success: false,
        message: 'Student record not found.',
      });
    }

    const {
      fullName,
      email,
      phone,
      rollNumber,
      dateOfBirth,
      gender,
      address,
      department,
      course,
      semester,
      admissionDate,
      profileImage,
      enrollmentStatus,
    } = req.body;

    const normalizedEmail = email.toLowerCase().trim();
    const normalizedRoll = rollNumber.toUpperCase().trim();

    const duplicate = await Student.findOne({
      _id: { $ne: id },
      $or: [{ email: normalizedEmail }, { rollNumber: normalizedRoll }],
    });

    if (duplicate) {
      const conflictField =
        duplicate.rollNumber === normalizedRoll ? 'roll number' : 'email address';
      return res.status(409).json({
        success: false,
        message: `Another student with this ${conflictField} already exists.`,
      });
    }

    existingStudent.fullName = fullName.trim();
    existingStudent.email = normalizedEmail;
    existingStudent.phone = phone.trim();
    existingStudent.rollNumber = normalizedRoll;
    existingStudent.dateOfBirth = dateOfBirth;
    existingStudent.gender = gender;
    existingStudent.address = address.trim();
    existingStudent.department = department;
    existingStudent.course = course;
    existingStudent.semester = Number(semester);
    if (admissionDate) existingStudent.admissionDate = admissionDate;
    if (profileImage !== undefined) existingStudent.profileImage = profileImage.trim();
    if (enrollmentStatus) existingStudent.enrollmentStatus = enrollmentStatus;

    const updatedStudent = await existingStudent.save();

    return res.status(200).json({
      success: true,
      message: 'Student record updated successfully.',
      student: updatedStudent,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Duplicate email address or roll number.',
      });
    }
    return next(error);
  }
};

export const deleteStudent = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid student ID format.',
      });
    }

    const deletedStudent = await Student.findByIdAndDelete(id);

    if (!deletedStudent) {
      return res.status(404).json({
        success: false,
        message: 'Student record not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Student record deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};
