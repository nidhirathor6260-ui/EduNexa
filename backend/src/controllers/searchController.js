import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import Course from '../models/Course.js';
import Assignment from '../models/Assignment.js';
import Notice from '../models/Notice.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const globalSearch = async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    if (q.length < 2) {
      return res.status(200).json({
        success: true,
        results: {
          students: [],
          teachers: [],
          courses: [],
          assignments: [],
          notices: [],
        },
      });
    }

    const pattern = new RegExp(escapeRegex(q), 'i');
    const role = req.user.role;

    const results = {
      students: [],
      teachers: [],
      courses: [],
      assignments: [],
      notices: [],
    };

    if (role === 'Admin') {
      const [students, teachers, courses, assignments, notices] =
        await Promise.all([
          Student.find({
            $or: [{ fullName: pattern }, { rollNumber: pattern }, { email: pattern }],
          })
            .select('fullName rollNumber email department semester')
            .limit(5),
          Teacher.find({
            $or: [{ fullName: pattern }, { employeeId: pattern }, { email: pattern }],
          })
            .select('fullName employeeId email department')
            .limit(5),
          Course.find({
            $or: [{ courseName: pattern }, { courseCode: pattern }],
          })
            .select('courseName courseCode department semester')
            .limit(5),
          Assignment.find({ title: pattern })
            .populate('course', 'courseCode courseName')
            .select('title course dueDate maxMarks')
            .limit(5),
          Notice.find({ $or: [{ title: pattern }, { description: pattern }] })
            .select('title targetRole targetDepartment publishDate status')
            .limit(5),
        ]);

      results.students = students;
      results.teachers = teachers;
      results.courses = courses;
      results.assignments = assignments;
      results.notices = notices;
    } else if (role === 'Teacher') {
      const teacher = await Teacher.findOne({
        $or: [{ user: req.user._id }, { email: req.user.email }],
      });
      const assignedCourses = teacher
        ? await Course.find({ assignedTeachers: teacher._id }).select('_id enrolledStudents')
        : [];
      const courseIds = assignedCourses.map((c) => c._id);
      const studentIds = assignedCourses.flatMap((c) => c.enrolledStudents);

      const [students, courses, assignments, notices] = await Promise.all([
        Student.find({
          _id: { $in: studentIds },
          $or: [{ fullName: pattern }, { rollNumber: pattern }, { email: pattern }],
        })
          .select('fullName rollNumber email department semester')
          .limit(5),
        Course.find({
          _id: { $in: courseIds },
          $or: [{ courseName: pattern }, { courseCode: pattern }],
        })
          .select('courseName courseCode department semester')
          .limit(5),
        Assignment.find({ course: { $in: courseIds }, title: pattern })
          .populate('course', 'courseCode courseName')
          .select('title course dueDate maxMarks')
          .limit(5),
        Notice.find({
          status: 'Published',
          targetRole: { $in: ['All', 'Teacher'] },
          $or: [{ title: pattern }, { description: pattern }],
        })
          .select('title targetRole targetDepartment publishDate')
          .limit(5),
      ]);

      results.students = students;
      results.courses = courses;
      results.assignments = assignments;
      results.notices = notices;
    } else if (role === 'Student') {
      const student = await Student.findOne({
        $or: [{ user: req.user._id }, { email: req.user.email }],
      });
      const enrolledCourses = student
        ? await Course.find({ enrolledStudents: student._id }).select('_id')
        : [];
      const courseIds = enrolledCourses.map((c) => c._id);

      const [courses, assignments, notices] = await Promise.all([
        Course.find({
          _id: { $in: courseIds },
          $or: [{ courseName: pattern }, { courseCode: pattern }],
        })
          .select('courseName courseCode department semester')
          .limit(5),
        Assignment.find({
          course: { $in: courseIds },
          status: { $ne: 'Draft' },
          title: pattern,
        })
          .populate('course', 'courseCode courseName')
          .select('title course dueDate maxMarks')
          .limit(5),
        Notice.find({
          status: 'Published',
          targetRole: { $in: ['All', 'Student'] },
          $or: [{ title: pattern }, { description: pattern }],
        })
          .select('title targetRole targetDepartment publishDate')
          .limit(5),
      ]);

      results.courses = courses;
      results.assignments = assignments;
      results.notices = notices;
    }

    return res.status(200).json({ success: true, results });
  } catch (error) {
    return next(error);
  }
};
