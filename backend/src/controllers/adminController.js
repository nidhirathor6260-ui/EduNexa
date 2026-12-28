import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import Course from '../models/Course.js';
import User from '../models/User.js';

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
