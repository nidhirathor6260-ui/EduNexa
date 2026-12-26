import Student from '../models/Student.js';
import User from '../models/User.js';

export const getAdminStats = async (req, res, next) => {
  try {
    const [
      totalStudents,
      activeStudents,
      totalTeachers,
      distinctCourses,
      departmentBreakdown,
    ] = await Promise.all([
      Student.countDocuments(),
      Student.countDocuments({ enrollmentStatus: 'Active' }),
      User.countDocuments({ role: 'Teacher' }),
      Student.distinct('course'),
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
        totalTeachers,
        totalCourses: distinctCourses.length,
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
