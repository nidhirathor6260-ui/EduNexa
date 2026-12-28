import mongoose from 'mongoose';
import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';
import Course from '../models/Course.js';
import Teacher from '../models/Teacher.js';
import Student from '../models/Student.js';

const resolveTeacher = (user) =>
  Teacher.findOne({ $or: [{ user: user._id }, { email: user.email }] });

const resolveStudent = (user) =>
  Student.findOne({ $or: [{ user: user._id }, { email: user.email }] });

const buildFileMeta = (file, folder) =>
  file
    ? {
        filename: file.filename,
        originalName: file.originalname,
        url: `/uploads/${folder}/${file.filename}`,
        mimetype: file.mimetype,
        size: file.size,
      }
    : null;

const canTeacherAccessCourse = async (user, courseId) => {
  if (user.role === 'Admin') return { allowed: true, teacher: null };
  const teacher = await resolveTeacher(user);
  if (!teacher) return { allowed: false, teacher: null };
  const course = await Course.findById(courseId);
  const assigned =
    course &&
    course.assignedTeachers.some((t) => t.toString() === teacher._id.toString());
  return { allowed: Boolean(assigned), teacher };
};

export const createAssignment = async (req, res, next) => {
  try {
    const {
      title,
      description,
      courseId,
      dueDate,
      maxMarks,
      allowResubmission,
      status,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ success: false, message: 'Invalid course ID.' });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found.' });
    }

    const access = await canTeacherAccessCourse(req.user, courseId);
    if (!access.allowed) {
      return res.status(403).json({
        success: false,
        message: 'You are not assigned to this course.',
      });
    }

    const assignment = await Assignment.create({
      title: title.trim(),
      description: description.trim(),
      course: courseId,
      teacher: access.teacher ? access.teacher._id : null,
      createdBy: req.user._id,
      dueDate,
      maxMarks: Number(maxMarks),
      attachment: buildFileMeta(req.file, 'assignments'),
      allowResubmission: allowResubmission === 'true' || allowResubmission === true,
      status: status || 'Active',
    });

    const populated = await Assignment.findById(assignment._id).populate(
      'course',
      'courseName courseCode department semester'
    );

    return res.status(201).json({
      success: true,
      message: 'Assignment created successfully.',
      assignment: populated,
    });
  } catch (error) {
    return next(error);
  }
};

export const getAssignments = async (req, res, next) => {
  try {
    const { courseId, status, upcoming } = req.query;
    const filter = {};

    let studentProfile = null;
    if (req.user.role === 'Student') {
      studentProfile = await resolveStudent(req.user);
      if (!studentProfile) {
        return res.status(200).json({ success: true, assignments: [] });
      }
      const enrolledCourses = await Course.find({
        enrolledStudents: studentProfile._id,
      }).select('_id');
      const enrolledIds = enrolledCourses.map((c) => c._id);
      filter.course = courseId
        ? enrolledIds.some((id) => id.toString() === courseId)
          ? courseId
          : null
        : { $in: enrolledIds };
      if (filter.course === null) {
        return res.status(200).json({ success: true, assignments: [] });
      }
      filter.status = { $ne: 'Draft' };
    } else if (req.user.role === 'Teacher') {
      const teacher = await resolveTeacher(req.user);
      if (!teacher) {
        return res.status(200).json({ success: true, assignments: [] });
      }
      const assignedCourses = await Course.find({
        assignedTeachers: teacher._id,
      }).select('_id');
      const assignedIds = assignedCourses.map((c) => c._id);
      filter.course = courseId
        ? assignedIds.some((id) => id.toString() === courseId)
          ? courseId
          : null
        : { $in: assignedIds };
      if (filter.course === null) {
        return res.status(200).json({ success: true, assignments: [] });
      }
    } else if (courseId) {
      filter.course = courseId;
    }

    if (status && req.user.role !== 'Student') {
      filter.status = status;
    }

    if (upcoming === 'true') {
      filter.dueDate = { $gte: new Date() };
    }

    const assignments = await Assignment.find(filter)
      .populate('course', 'courseName courseCode department semester')
      .populate('teacher', 'fullName employeeId')
      .sort({ dueDate: 1, createdAt: -1 });

    if (req.user.role === 'Student' && studentProfile) {
      const submissions = await Submission.find({
        student: studentProfile._id,
        assignment: { $in: assignments.map((a) => a._id) },
      });
      const subMap = new Map(submissions.map((s) => [s.assignment.toString(), s]));
      const enriched = assignments.map((a) => ({
        ...a.toJSON(),
        mySubmission: subMap.get(a._id.toString()) || null,
      }));
      return res.status(200).json({ success: true, assignments: enriched });
    }

    return res.status(200).json({ success: true, assignments });
  } catch (error) {
    return next(error);
  }
};

export const updateAssignment = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid assignment ID.' });
    }

    const assignment = await Assignment.findById(id);
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found.' });
    }

    const access = await canTeacherAccessCourse(req.user, assignment.course);
    if (!access.allowed) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to edit this assignment.',
      });
    }

    const { title, description, dueDate, maxMarks, allowResubmission, status } = req.body;
    if (title) assignment.title = title.trim();
    if (description) assignment.description = description.trim();
    if (dueDate) assignment.dueDate = dueDate;
    if (maxMarks !== undefined) assignment.maxMarks = Number(maxMarks);
    if (allowResubmission !== undefined) {
      assignment.allowResubmission =
        allowResubmission === 'true' || allowResubmission === true;
    }
    if (status) assignment.status = status;
    if (req.file) assignment.attachment = buildFileMeta(req.file, 'assignments');

    await assignment.save();
    const populated = await Assignment.findById(id).populate(
      'course',
      'courseName courseCode department semester'
    );

    return res.status(200).json({
      success: true,
      message: 'Assignment updated successfully.',
      assignment: populated,
    });
  } catch (error) {
    return next(error);
  }
};

export const deleteAssignment = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid assignment ID.' });
    }

    const assignment = await Assignment.findById(id);
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found.' });
    }

    const access = await canTeacherAccessCourse(req.user, assignment.course);
    if (!access.allowed) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this assignment.',
      });
    }

    await Assignment.findByIdAndDelete(id);
    await Submission.deleteMany({ assignment: id });

    return res.status(200).json({
      success: true,
      message: 'Assignment deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};

export const submitAssignment = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid assignment ID.' });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please attach a valid submission file.',
      });
    }

    const assignment = await Assignment.findById(id);
    if (!assignment || assignment.status === 'Draft') {
      return res.status(404).json({ success: false, message: 'Assignment not found.' });
    }

    const student = await resolveStudent(req.user);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found.',
      });
    }

    const course = await Course.findById(assignment.course);
    const isEnrolled =
      course &&
      course.enrolledStudents.some((s) => s.toString() === student._id.toString());
    if (!isEnrolled) {
      return res.status(403).json({
        success: false,
        message: 'You are not enrolled in this course.',
      });
    }

    const existing = await Submission.findOne({
      assignment: id,
      student: student._id,
    });

    if (existing && !assignment.allowResubmission) {
      return res.status(409).json({
        success: false,
        message: 'You have already submitted this assignment.',
      });
    }

    const isLate = new Date() > new Date(assignment.dueDate);
    const fileMeta = buildFileMeta(req.file, 'submissions');

    let submission;
    if (existing) {
      existing.submittedFile = fileMeta;
      existing.submittedAt = new Date();
      existing.status = isLate ? 'Late' : 'Submitted';
      existing.marks = null;
      existing.feedback = '';
      submission = await existing.save();
    } else {
      submission = await Submission.create({
        assignment: id,
        student: student._id,
        submittedFile: fileMeta,
        status: isLate ? 'Late' : 'Submitted',
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Assignment submitted successfully.',
      submission,
    });
  } catch (error) {
    return next(error);
  }
};

export const getSubmissions = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid assignment ID.' });
    }

    const assignment = await Assignment.findById(id).populate(
      'course',
      'courseName courseCode'
    );
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found.' });
    }

    const access = await canTeacherAccessCourse(req.user, assignment.course._id);
    if (!access.allowed) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view submissions for this assignment.',
      });
    }

    const submissions = await Submission.find({ assignment: id })
      .populate('student', 'fullName rollNumber email department semester')
      .sort({ submittedAt: -1 });

    return res.status(200).json({
      success: true,
      assignment,
      submissions,
    });
  } catch (error) {
    return next(error);
  }
};

export const evaluateSubmission = async (req, res, next) => {
  try {
    const { submissionId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(submissionId)) {
      return res.status(400).json({ success: false, message: 'Invalid submission ID.' });
    }

    const submission = await Submission.findById(submissionId).populate('assignment');
    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found.' });
    }

    const access = await canTeacherAccessCourse(req.user, submission.assignment.course);
    if (!access.allowed) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to evaluate this submission.',
      });
    }

    const numericMarks = Number(req.body.marks);
    if (
      Number.isNaN(numericMarks) ||
      numericMarks < 0 ||
      numericMarks > submission.assignment.maxMarks
    ) {
      return res.status(400).json({
        success: false,
        message: `Marks must be between 0 and ${submission.assignment.maxMarks}.`,
      });
    }

    submission.marks = numericMarks;
    submission.feedback = req.body.feedback?.trim() || '';
    submission.status = 'Evaluated';
    submission.evaluatedBy = req.user._id;
    submission.evaluatedAt = new Date();

    await submission.save();

    const populated = await Submission.findById(submissionId).populate(
      'student',
      'fullName rollNumber email'
    );

    return res.status(200).json({
      success: true,
      message: 'Submission evaluated successfully.',
      submission: populated,
    });
  } catch (error) {
    return next(error);
  }
};
