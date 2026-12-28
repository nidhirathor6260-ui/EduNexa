import mongoose from 'mongoose';
import Examination from '../models/Examination.js';
import Result from '../models/Result.js';
import Course from '../models/Course.js';
import Teacher from '../models/Teacher.js';
import Student from '../models/Student.js';

const calculateGrade = (percentage) => {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B+';
  if (percentage >= 60) return 'B';
  if (percentage >= 50) return 'C';
  if (percentage >= 40) return 'D';
  return 'F';
};

const resolveTeacher = (user) =>
  Teacher.findOne({ $or: [{ user: user._id }, { email: user.email }] });

const resolveStudent = (user) =>
  Student.findOne({ $or: [{ user: user._id }, { email: user.email }] });

const canAccessCourse = async (user, courseId) => {
  if (user.role === 'Admin') return true;
  if (user.role !== 'Teacher') return false;
  const teacher = await resolveTeacher(user);
  if (!teacher) return false;
  const course = await Course.findById(courseId);
  return Boolean(
    course &&
      course.assignedTeachers.some((t) => t.toString() === teacher._id.toString())
  );
};

export const createExamination = async (req, res, next) => {
  try {
    const { examName, courseId, subject, examType, examDate, maxMarks, semester } =
      req.body;

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ success: false, message: 'Invalid course ID.' });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found.' });
    }

    const allowed = await canAccessCourse(req.user, courseId);
    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to create exams for this course.',
      });
    }

    const exam = await Examination.create({
      examName: examName.trim(),
      course: courseId,
      subject: subject.trim(),
      examType,
      examDate,
      maxMarks: Number(maxMarks),
      semester: Number(semester),
      createdBy: req.user._id,
    });

    const populated = await Examination.findById(exam._id).populate(
      'course',
      'courseName courseCode department'
    );

    return res.status(201).json({
      success: true,
      message: 'Examination created successfully.',
      exam: populated,
    });
  } catch (error) {
    return next(error);
  }
};

export const getExaminations = async (req, res, next) => {
  try {
    const { courseId, semester } = req.query;
    const filter = {};

    if (req.user.role === 'Teacher') {
      const teacher = await resolveTeacher(req.user);
      if (!teacher) return res.status(200).json({ success: true, exams: [] });
      const courses = await Course.find({ assignedTeachers: teacher._id }).select('_id');
      const ids = courses.map((c) => c._id);
      filter.course = courseId
        ? ids.some((id) => id.toString() === courseId)
          ? courseId
          : null
        : { $in: ids };
      if (filter.course === null) return res.status(200).json({ success: true, exams: [] });
    } else if (req.user.role === 'Student') {
      const student = await resolveStudent(req.user);
      if (!student) return res.status(200).json({ success: true, exams: [] });
      const courses = await Course.find({ enrolledStudents: student._id }).select('_id');
      const ids = courses.map((c) => c._id);
      filter.course = { $in: ids };
      filter.isPublished = true;
    } else if (courseId) {
      filter.course = courseId;
    }

    if (semester && !Number.isNaN(Number(semester))) {
      filter.semester = Number(semester);
    }

    const exams = await Examination.find(filter)
      .populate('course', 'courseName courseCode department semester')
      .sort({ examDate: -1 });

    return res.status(200).json({ success: true, exams });
  } catch (error) {
    return next(error);
  }
};

export const togglePublishExam = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid exam ID.' });
    }

    const exam = await Examination.findById(id);
    if (!exam) {
      return res.status(404).json({ success: false, message: 'Examination not found.' });
    }

    const allowed = await canAccessCourse(req.user, exam.course);
    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to publish this examination.',
      });
    }

    exam.isPublished =
      typeof req.body.isPublished === 'boolean'
        ? req.body.isPublished
        : !exam.isPublished;
    await exam.save();

    return res.status(200).json({
      success: true,
      message: exam.isPublished
        ? 'Examination results published.'
        : 'Examination results unpublished.',
      exam,
    });
  } catch (error) {
    return next(error);
  }
};

export const deleteExamination = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid exam ID.' });
    }

    const exam = await Examination.findByIdAndDelete(id);
    if (!exam) {
      return res.status(404).json({ success: false, message: 'Examination not found.' });
    }

    await Result.deleteMany({ examination: id });

    return res.status(200).json({
      success: true,
      message: 'Examination deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};

export const upsertExamResults = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { entries } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid exam ID.' });
    }

    const exam = await Examination.findById(id);
    if (!exam) {
      return res.status(404).json({ success: false, message: 'Examination not found.' });
    }

    const allowed = await canAccessCourse(req.user, exam.course);
    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to enter marks for this examination.',
      });
    }

    if (exam.isPublished && req.user.role !== 'Admin') {
      return res.status(403).json({
        success: false,
        message: 'Published results are locked. Only an Administrator can modify them.',
      });
    }

    const operations = [];
    for (const entry of entries) {
      const obtained = Number(entry.obtainedMarks);
      if (Number.isNaN(obtained) || obtained < 0 || obtained > exam.maxMarks) {
        return res.status(400).json({
          success: false,
          message: `Obtained marks must be between 0 and ${exam.maxMarks}.`,
        });
      }

      const percentage = Math.round((obtained / exam.maxMarks) * 1000) / 10;
      const grade = calculateGrade(percentage);

      operations.push({
        updateOne: {
          filter: { student: entry.studentId, examination: exam._id },
          update: {
            $set: {
              obtainedMarks: obtained,
              maxMarks: exam.maxMarks,
              percentage,
              grade,
              remarks: entry.remarks?.trim() || '',
              enteredBy: req.user._id,
            },
          },
          upsert: true,
        },
      });
    }

    await Result.bulkWrite(operations);

    const results = await Result.find({ examination: exam._id })
      .populate('student', 'fullName rollNumber email department semester')
      .sort({ obtainedMarks: -1 });

    return res.status(200).json({
      success: true,
      message: 'Examination results saved successfully.',
      results,
    });
  } catch (error) {
    return next(error);
  }
};

export const getExamResults = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid exam ID.' });
    }

    const exam = await Examination.findById(id).populate(
      'course',
      'courseName courseCode department semester'
    );
    if (!exam) {
      return res.status(404).json({ success: false, message: 'Examination not found.' });
    }

    const allowed = await canAccessCourse(req.user, exam.course._id);
    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view results for this examination.',
      });
    }

    const results = await Result.find({ examination: id })
      .populate('student', 'fullName rollNumber email department semester')
      .sort({ obtainedMarks: -1 });

    const total = results.length;
    const avgPercentage =
      total > 0
        ? Math.round(
            (results.reduce((sum, r) => sum + r.percentage, 0) / total) * 10
          ) / 10
        : 0;
    const passCount = results.filter((r) => r.grade !== 'F').length;

    return res.status(200).json({
      success: true,
      exam,
      results,
      summary: {
        total,
        avgPercentage,
        passRate: total > 0 ? Math.round((passCount / total) * 1000) / 10 : 0,
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const getMyResults = async (req, res, next) => {
  try {
    const student = await resolveStudent(req.user);
    if (!student) {
      return res.status(200).json({
        success: true,
        results: [],
        summary: { total: 0, avgPercentage: 0 },
      });
    }

    const results = await Result.find({ student: student._id })
      .populate({
        path: 'examination',
        match: { isPublished: true },
        populate: { path: 'course', select: 'courseName courseCode department' },
      })
      .sort({ createdAt: -1 });

    const publishedResults = results.filter((r) => Boolean(r.examination));
    const total = publishedResults.length;
    const avgPercentage =
      total > 0
        ? Math.round(
            (publishedResults.reduce((sum, r) => sum + r.percentage, 0) / total) *
              10
          ) / 10
        : 0;

    return res.status(200).json({
      success: true,
      results: publishedResults,
      summary: { total, avgPercentage },
    });
  } catch (error) {
    return next(error);
  }
};
