import mongoose from 'mongoose';
import Course from '../models/Course.js';
import Teacher from '../models/Teacher.js';
import Student from '../models/Student.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const createCourse = async (req, res, next) => {
  try {
    const {
      courseName,
      courseCode,
      description,
      department,
      duration,
      semester,
      status,
    } = req.body;

    const normalizedCode = courseCode.toUpperCase().trim();
    const existing = await Course.findOne({ courseCode: normalizedCode });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A course with this course code already exists.',
      });
    }

    const course = await Course.create({
      courseName: courseName.trim(),
      courseCode: normalizedCode,
      description: description.trim(),
      department,
      duration: duration?.trim() || '1 Semester',
      semester: Number(semester),
      status: status || 'Active',
    });

    return res.status(201).json({
      success: true,
      message: 'Course created successfully.',
      course,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A course with this course code already exists.',
      });
    }
    return next(error);
  }
};

export const getCourses = async (req, res, next) => {
  try {
    const { search = '', department = '', semester = '', status = '' } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const filter = {};

    if (req.user.role === 'Teacher') {
      const teacher = await Teacher.findOne({
        $or: [{ user: req.user._id }, { email: req.user.email }],
      });
      if (!teacher) {
        return res.status(200).json({
          success: true,
          courses: [],
          pagination: { total: 0, page, limit, totalPages: 1 },
        });
      }
      filter.assignedTeachers = teacher._id;
    } else if (req.user.role === 'Student') {
      const student = await Student.findOne({
        $or: [{ user: req.user._id }, { email: req.user.email }],
      });
      if (!student) {
        return res.status(200).json({
          success: true,
          courses: [],
          pagination: { total: 0, page, limit, totalPages: 1 },
        });
      }
      filter.enrolledStudents = student._id;
    }

    if (search.trim()) {
      const pattern = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ courseName: pattern }, { courseCode: pattern }];
    }

    if (department.trim()) {
      filter.department = department.trim();
    }

    if (semester !== '' && !Number.isNaN(Number(semester))) {
      filter.semester = Number(semester);
    }

    if (status.trim()) {
      filter.status = status.trim();
    }

    const [courses, total] = await Promise.all([
      Course.find(filter)
        .populate('assignedTeachers', 'fullName employeeId email department')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Course.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      courses,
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

export const getCourseById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid course ID format.',
      });
    }

    const course = await Course.findById(id)
      .populate('assignedTeachers', 'fullName employeeId email department qualification')
      .populate('enrolledStudents', 'fullName rollNumber email department semester enrollmentStatus');

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    if (req.user.role === 'Teacher') {
      const teacher = await Teacher.findOne({
        $or: [{ user: req.user._id }, { email: req.user.email }],
      });
      const isAssigned =
        teacher &&
        course.assignedTeachers.some(
          (t) => t._id.toString() === teacher._id.toString()
        );
      if (!isAssigned) {
        return res.status(403).json({
          success: false,
          message: 'You are not assigned to this course.',
        });
      }
    } else if (req.user.role === 'Student') {
      const student = await Student.findOne({
        $or: [{ user: req.user._id }, { email: req.user.email }],
      });
      const isEnrolled =
        student &&
        course.enrolledStudents.some(
          (s) => s._id.toString() === student._id.toString()
        );
      if (!isEnrolled) {
        return res.status(403).json({
          success: false,
          message: 'You are not enrolled in this course.',
        });
      }
    }

    return res.status(200).json({
      success: true,
      course,
    });
  } catch (error) {
    return next(error);
  }
};

export const updateCourse = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid course ID format.',
      });
    }

    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    const {
      courseName,
      courseCode,
      description,
      department,
      duration,
      semester,
      status,
    } = req.body;

    const normalizedCode = courseCode.toUpperCase().trim();
    const duplicate = await Course.findOne({
      _id: { $ne: id },
      courseCode: normalizedCode,
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: 'Another course with this course code already exists.',
      });
    }

    course.courseName = courseName.trim();
    course.courseCode = normalizedCode;
    course.description = description.trim();
    course.department = department;
    course.duration = duration?.trim() || course.duration;
    course.semester = Number(semester);
    if (status) course.status = status;

    const updatedCourse = await course.save();

    return res.status(200).json({
      success: true,
      message: 'Course updated successfully.',
      course: updatedCourse,
    });
  } catch (error) {
    return next(error);
  }
};

export const deleteCourse = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid course ID format.',
      });
    }

    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    if (course.enrolledStudents.length > 0 && req.query.force !== 'true') {
      return res.status(409).json({
        success: false,
        message:
          'Cannot delete a course with enrolled students. Unenroll students or archive the course first.',
      });
    }

    await Course.findByIdAndDelete(id);
    await Teacher.updateMany(
      { assignedCourses: id },
      { $pull: { assignedCourses: id } }
    );

    return res.status(200).json({
      success: true,
      message: 'Course deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};

export const assignTeachers = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { teacherIds = [] } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid course ID format.',
      });
    }

    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    const uniqueIds = [...new Set(teacherIds.map(String))];
    const invalidIds = uniqueIds.filter((tid) => !mongoose.Types.ObjectId.isValid(tid));
    if (invalidIds.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'One or more teacher IDs are invalid.',
      });
    }

    const validTeachers = await Teacher.find({ _id: { $in: uniqueIds } });
    if (validTeachers.length !== uniqueIds.length) {
      return res.status(404).json({
        success: false,
        message: 'One or more selected teachers were not found.',
      });
    }

    await Teacher.updateMany(
      { assignedCourses: id, _id: { $nin: uniqueIds } },
      { $pull: { assignedCourses: id } }
    );
    await Teacher.updateMany(
      { _id: { $in: uniqueIds } },
      { $addToSet: { assignedCourses: id } }
    );

    course.assignedTeachers = uniqueIds;
    await course.save();

    const populated = await Course.findById(id).populate(
      'assignedTeachers',
      'fullName employeeId email department'
    );

    return res.status(200).json({
      success: true,
      message: 'Assigned teachers updated successfully.',
      course: populated,
    });
  } catch (error) {
    return next(error);
  }
};

export const enrollStudents = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { studentIds = [] } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid course ID format.',
      });
    }

    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    const uniqueIds = [...new Set(studentIds.map(String))];
    const invalidIds = uniqueIds.filter((sid) => !mongoose.Types.ObjectId.isValid(sid));
    if (invalidIds.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'One or more student IDs are invalid.',
      });
    }

    const validStudents = await Student.find({ _id: { $in: uniqueIds } });
    if (validStudents.length !== uniqueIds.length) {
      return res.status(404).json({
        success: false,
        message: 'One or more selected students were not found.',
      });
    }

    course.enrolledStudents = uniqueIds;
    await course.save();

    const populated = await Course.findById(id)
      .populate('assignedTeachers', 'fullName employeeId email department')
      .populate('enrolledStudents', 'fullName rollNumber email department semester');

    return res.status(200).json({
      success: true,
      message: 'Course enrollment updated successfully.',
      course: populated,
    });
  } catch (error) {
    return next(error);
  }
};
