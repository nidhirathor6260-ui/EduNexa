import mongoose from 'mongoose';
import Attendance from '../models/Attendance.js';
import Course from '../models/Course.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';

const normalizeDate = (dateInput) => {
  const d = new Date(dateInput);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
};

const resolveTeacherProfile = async (user) =>
  Teacher.findOne({ $or: [{ user: user._id }, { email: user.email }] });

const resolveStudentProfile = async (user) =>
  Student.findOne({ $or: [{ user: user._id }, { email: user.email }] });

const buildSummary = (records) => {
  const total = records.length;
  const present = records.filter((r) => r.status === 'Present').length;
  const late = records.filter((r) => r.status === 'Late').length;
  const absent = records.filter((r) => r.status === 'Absent').length;
  const effectivePresent = present + late;
  const percentage = total > 0 ? Math.round((effectivePresent / total) * 1000) / 10 : 0;

  return { total, present, late, absent, percentage };
};

export const markAttendance = async (req, res, next) => {
  try {
    const { courseId, date, records } = req.body;

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid course ID format.',
      });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    let teacherDoc = null;
    if (req.user.role === 'Teacher') {
      teacherDoc = await resolveTeacherProfile(req.user);
      const isAssigned =
        teacherDoc &&
        course.assignedTeachers.some(
          (t) => t.toString() === teacherDoc._id.toString()
        );
      if (!isAssigned) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to mark attendance for this course.',
        });
      }
    }

    const normalizedDate = normalizeDate(date);
    const operations = records.map((item) => ({
      updateOne: {
        filter: {
          student: item.studentId,
          course: courseId,
          date: normalizedDate,
        },
        update: {
          $set: {
            status: item.status,
            remarks: item.remarks?.trim() || '',
            teacher: teacherDoc ? teacherDoc._id : null,
            markedBy: req.user._id,
          },
        },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(operations);

    const saved = await Attendance.find({
      course: courseId,
      date: normalizedDate,
    })
      .populate('student', 'fullName rollNumber email department semester')
      .populate('course', 'courseName courseCode department');

    return res.status(200).json({
      success: true,
      message: 'Attendance recorded successfully.',
      records: saved,
      summary: buildSummary(saved),
    });
  } catch (error) {
    return next(error);
  }
};

export const getAttendance = async (req, res, next) => {
  try {
    const { courseId, studentId, department, date, status } = req.query;
    const filter = {};

    if (req.user.role === 'Student') {
      const student = await resolveStudentProfile(req.user);
      if (!student) {
        return res.status(200).json({
          success: true,
          records: [],
          summary: buildSummary([]),
        });
      }
      filter.student = student._id;
    } else if (req.user.role === 'Teacher') {
      const teacher = await resolveTeacherProfile(req.user);
      if (!teacher) {
        return res.status(200).json({
          success: true,
          records: [],
          summary: buildSummary([]),
        });
      }
      const assignedCourses = await Course.find({
        assignedTeachers: teacher._id,
      }).select('_id');
      const allowedIds = assignedCourses.map((c) => c._id);

      if (courseId && !allowedIds.some((id) => id.toString() === courseId)) {
        return res.status(403).json({
          success: false,
          message: 'You are not assigned to this course.',
        });
      }
      filter.course = courseId ? courseId : { $in: allowedIds };
    } else if (courseId) {
      filter.course = courseId;
    }

    if (studentId && req.user.role !== 'Student') {
      filter.student = studentId;
    }

    if (date) {
      filter.date = normalizeDate(date);
    }

    if (status) {
      filter.status = status;
    }

    if (department && !courseId) {
      const deptCourses = await Course.find({ department }).select('_id');
      const deptCourseIds = deptCourses.map((c) => c._id);
      if (filter.course?.$in) {
        filter.course.$in = filter.course.$in.filter((id) =>
          deptCourseIds.some((dId) => dId.toString() === id.toString())
        );
      } else {
        filter.course = { $in: deptCourseIds };
      }
    }

    const records = await Attendance.find(filter)
      .populate('student', 'fullName rollNumber email department semester')
      .populate('course', 'courseName courseCode department semester')
      .sort({ date: -1, createdAt: -1 })
      .limit(200);

    return res.status(200).json({
      success: true,
      records,
      summary: buildSummary(records),
    });
  } catch (error) {
    return next(error);
  }
};

export const getStudentAttendance = async (req, res, next) => {
  try {
    const { studentId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid student ID format.',
      });
    }

    if (req.user.role === 'Student') {
      const ownProfile = await resolveStudentProfile(req.user);
      if (!ownProfile || ownProfile._id.toString() !== studentId) {
        return res.status(403).json({
          success: false,
          message: 'You can only view your own attendance records.',
        });
      }
    }

    const records = await Attendance.find({ student: studentId })
      .populate('course', 'courseName courseCode department semester')
      .sort({ date: -1 });

    const byCourseMap = new Map();
    for (const rec of records) {
      const cid = rec.course?._id?.toString();
      if (!cid) continue;
      if (!byCourseMap.has(cid)) {
        byCourseMap.set(cid, { course: rec.course, records: [] });
      }
      byCourseMap.get(cid).records.push(rec);
    }

    const courseWise = Array.from(byCourseMap.values()).map((entry) => ({
      course: entry.course,
      ...buildSummary(entry.records),
    }));

    return res.status(200).json({
      success: true,
      records,
      summary: buildSummary(records),
      courseWise,
    });
  } catch (error) {
    return next(error);
  }
};

export const getCourseAttendance = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid course ID format.',
      });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    if (req.user.role === 'Teacher') {
      const teacher = await resolveTeacherProfile(req.user);
      const isAssigned =
        teacher &&
        course.assignedTeachers.some(
          (t) => t.toString() === teacher._id.toString()
        );
      if (!isAssigned) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to view attendance for this course.',
        });
      }
    }

    const filter = { course: courseId };
    if (req.query.date) {
      filter.date = normalizeDate(req.query.date);
    }

    const records = await Attendance.find(filter)
      .populate('student', 'fullName rollNumber email department semester')
      .sort({ date: -1 });

    return res.status(200).json({
      success: true,
      course,
      records,
      summary: buildSummary(records),
    });
  } catch (error) {
    return next(error);
  }
};

export const updateAttendance = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid attendance ID format.',
      });
    }

    const record = await Attendance.findById(id);
    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found.',
      });
    }

    if (req.user.role === 'Teacher') {
      const teacher = await resolveTeacherProfile(req.user);
      const course = await Course.findById(record.course);
      const isAssigned =
        teacher &&
        course &&
        course.assignedTeachers.some(
          (t) => t.toString() === teacher._id.toString()
        );
      if (!isAssigned) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to update this attendance record.',
        });
      }
    }

    const { status, remarks } = req.body;
    if (status) record.status = status;
    if (remarks !== undefined) record.remarks = remarks.trim();
    record.markedBy = req.user._id;

    await record.save();

    const populated = await Attendance.findById(id)
      .populate('student', 'fullName rollNumber email')
      .populate('course', 'courseName courseCode');

    return res.status(200).json({
      success: true,
      message: 'Attendance record updated successfully.',
      record: populated,
    });
  } catch (error) {
    return next(error);
  }
};
