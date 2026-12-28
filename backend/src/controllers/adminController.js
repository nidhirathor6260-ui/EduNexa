import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import Course from '../models/Course.js';
import User from '../models/User.js';
import Attendance from '../models/Attendance.js';
import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';
import Result from '../models/Result.js';

const csvEscape = (val) => {
  const str = val === null || val === undefined ? '' : String(val);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const toCsv = (headers, rows) => {
  const headLine = headers.map(csvEscape).join(',');
  const bodyLines = rows.map((row) => row.map(csvEscape).join(','));
  return [headLine, ...bodyLines].join('\r\n');
};

export const getAdminStats = async (req, res, next) => {
  try {
    const [
      totalStudents,
      activeStudents,
      teacherRecordsCount,
      teacherUsersCount,
      totalCourses,
      departmentBreakdown,
    ] = await Promise.all([
      Student.countDocuments(),
      Student.countDocuments({ enrollmentStatus: 'Active' }),
      Teacher.countDocuments(),
      User.countDocuments({ role: 'Teacher' }),
      Course.countDocuments(),
      Student.aggregate([
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalStudents,
        activeStudents,
        totalTeachers: Math.max(teacherRecordsCount, teacherUsersCount),
        totalCourses,
        departmentBreakdown: departmentBreakdown.map((item) => ({
          department: item._id,
          count: item.count,
        })),
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const getAdminAnalytics = async (req, res, next) => {
  try {
    const [
      departmentDistribution,
      enrollmentTrendRaw,
      attendanceByStatusRaw,
      attendanceTrendRaw,
      gradeDistributionRaw,
      totalAssignments,
      totalSubmissions,
      evaluatedSubmissions,
    ] = await Promise.all([
      Student.aggregate([
        { $group: { _id: '$department', students: { $sum: 1 } } },
        { $sort: { students: -1, _id: 1 } },
      ]),
      Student.aggregate([
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m', date: '$admissionDate' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 12 },
      ]),
      Attendance.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Attendance.aggregate([
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
            present: {
              $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] },
            },
            late: {
              $sum: { $cond: [{ $eq: ['$status', 'Late'] }, 1, 0] },
            },
            absent: {
              $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] },
            },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 14 },
      ]),
      Result.aggregate([
        { $group: { _id: '$grade', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Assignment.countDocuments(),
      Submission.countDocuments(),
      Submission.countDocuments({ status: 'Evaluated' }),
    ]);

    const attMap = { Present: 0, Late: 0, Absent: 0 };
    for (const item of attendanceByStatusRaw) {
      attMap[item._id] = item.count;
    }
    const attTotal = attMap.Present + attMap.Late + attMap.Absent;
    const attPercentage =
      attTotal > 0
        ? Math.round(((attMap.Present + attMap.Late) / attTotal) * 1000) / 10
        : 0;

    return res.status(200).json({
      success: true,
      analytics: {
        departmentDistribution: departmentDistribution.map((d) => ({
          department: d._id,
          students: d.students,
        })),
        enrollmentTrend: enrollmentTrendRaw.map((e) => ({
          month: e._id,
          students: e.count,
        })),
        attendanceStats: {
          present: attMap.Present,
          late: attMap.Late,
          absent: attMap.Absent,
          total: attTotal,
          percentage: attPercentage,
        },
        attendanceTrend: attendanceTrendRaw.map((t) => ({
          date: t._id,
          present: t.present,
          late: t.late,
          absent: t.absent,
        })),
        gradeDistribution: gradeDistributionRaw.map((g) => ({
          grade: g._id,
          count: g.count,
        })),
        assignmentStats: {
          totalAssignments,
          totalSubmissions,
          evaluatedSubmissions,
          pendingEvaluation: Math.max(0, totalSubmissions - evaluatedSubmissions),
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const exportAdminReport = async (req, res, next) => {
  try {
    const { type } = req.params;
    const format = (req.query.format || 'json').toLowerCase();

    let title = '';
    let headers = [];
    let rows = [];

    if (type === 'students') {
      title = 'ABES Engineering College — Student Enrollment Report';
      headers = ['Roll Number', 'Full Name', 'Email', 'Department', 'Course', 'Semester', 'Status'];
      const students = await Student.find().sort({ rollNumber: 1 });
      rows = students.map((s) => [
        s.rollNumber,
        s.fullName,
        s.email,
        s.department,
        s.course,
        `Sem ${s.semester}`,
        s.enrollmentStatus,
      ]);
    } else if (type === 'attendance') {
      title = 'ABES Engineering College — Attendance Report';
      headers = ['Date', 'Course Code', 'Course Name', 'Roll Number', 'Student Name', 'Status', 'Remarks'];
      const records = await Attendance.find()
        .populate('course', 'courseCode courseName')
        .populate('student', 'rollNumber fullName')
        .sort({ date: -1 })
        .limit(500);
      rows = records.map((r) => [
        new Date(r.date).toISOString().split('T')[0],
        r.course?.courseCode || '—',
        r.course?.courseName || '—',
        r.student?.rollNumber || '—',
        r.student?.fullName || '—',
        r.status,
        r.remarks || '',
      ]);
    } else if (type === 'results') {
      title = 'ABES Engineering College — Academic Performance Report';
      headers = ['Examination', 'Course', 'Roll Number', 'Student Name', 'Obtained', 'Max Marks', 'Percentage', 'Grade'];
      const results = await Result.find()
        .populate({
          path: 'examination',
          populate: { path: 'course', select: 'courseCode' },
        })
        .populate('student', 'rollNumber fullName')
        .sort({ createdAt: -1 })
        .limit(500);
      rows = results.map((r) => [
        r.examination?.examName || '—',
        r.examination?.course?.courseCode || '—',
        r.student?.rollNumber || '—',
        r.student?.fullName || '—',
        r.obtainedMarks,
        r.maxMarks,
        `${r.percentage}%`,
        r.grade,
      ]);
    } else if (type === 'courses') {
      title = 'ABES Engineering College — Course Directory Report';
      headers = ['Course Code', 'Course Name', 'Department', 'Semester', 'Teachers', 'Enrolled Students', 'Status'];
      const courses = await Course.find()
        .populate('assignedTeachers', 'fullName')
        .sort({ department: 1, semester: 1 });
      rows = courses.map((c) => [
        c.courseCode,
        c.courseName,
        c.department,
        `Sem ${c.semester}`,
        c.assignedTeachers.map((t) => t.fullName).join('; ') || 'Unassigned',
        c.enrolledStudents.length,
        c.status,
      ]);
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid report type. Use students, attendance, results, or courses.',
      });
    }

    if (format === 'csv') {
      const csv = toCsv(headers, rows);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="abes-${type}-report.csv"`
      );
      return res.status(200).send(csv);
    }

    return res.status(200).json({
      success: true,
      report: {
        type,
        title,
        generatedAt: new Date().toISOString(),
        headers,
        rows,
      },
    });
  } catch (error) {
    return next(error);
  }
};
