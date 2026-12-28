import mongoose from 'mongoose';
import Notice from '../models/Notice.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';

export const createNotice = async (req, res, next) => {
  try {
    const {
      title,
      description,
      targetRole,
      targetDepartment,
      publishDate,
      expiryDate,
      status,
    } = req.body;

    const notice = await Notice.create({
      title: title.trim(),
      description: description.trim(),
      createdBy: req.user._id,
      targetRole: targetRole || 'All',
      targetDepartment: targetDepartment || 'All',
      publishDate: publishDate || Date.now(),
      expiryDate: expiryDate || null,
      status: status || 'Published',
    });

    return res.status(201).json({
      success: true,
      message: 'Notice created successfully.',
      notice,
    });
  } catch (error) {
    return next(error);
  }
};

export const getNotices = async (req, res, next) => {
  try {
    const { status, targetRole, targetDepartment } = req.query;
    const filter = {};

    if (req.user.role === 'Admin') {
      if (status) filter.status = status;
      if (targetRole) filter.targetRole = targetRole;
      if (targetDepartment) filter.targetDepartment = targetDepartment;
    } else {
      const now = new Date();
      let userDept = null;
      if (req.user.role === 'Student') {
        const student = await Student.findOne({
          $or: [{ user: req.user._id }, { email: req.user.email }],
        }).select('department');
        userDept = student?.department || null;
      } else if (req.user.role === 'Teacher') {
        const teacher = await Teacher.findOne({
          $or: [{ user: req.user._id }, { email: req.user.email }],
        }).select('department');
        userDept = teacher?.department || null;
      }

      filter.status = 'Published';
      filter.targetRole = { $in: ['All', req.user.role] };
      filter.publishDate = { $lte: now };
      filter.$and = [
        {
          $or: [{ expiryDate: null }, { expiryDate: { $gte: now } }],
        },
        {
          $or: userDept
            ? [{ targetDepartment: 'All' }, { targetDepartment: userDept }]
            : [{ targetDepartment: 'All' }],
        },
      ];
    }

    const notices = await Notice.find(filter)
      .populate('createdBy', 'fullName role')
      .sort({ publishDate: -1, createdAt: -1 })
      .limit(50);

    return res.status(200).json({ success: true, notices });
  } catch (error) {
    return next(error);
  }
};

export const updateNotice = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid notice ID.' });
    }

    const notice = await Notice.findById(id);
    if (!notice) {
      return res.status(404).json({ success: false, message: 'Notice not found.' });
    }

    const {
      title,
      description,
      targetRole,
      targetDepartment,
      publishDate,
      expiryDate,
      status,
    } = req.body;

    if (title !== undefined) notice.title = title.trim();
    if (description !== undefined) notice.description = description.trim();
    if (targetRole !== undefined) notice.targetRole = targetRole;
    if (targetDepartment !== undefined) notice.targetDepartment = targetDepartment;
    if (publishDate !== undefined) notice.publishDate = publishDate;
    if (expiryDate !== undefined) notice.expiryDate = expiryDate || null;
    if (status !== undefined) notice.status = status;

    await notice.save();

    return res.status(200).json({
      success: true,
      message: 'Notice updated successfully.',
      notice,
    });
  } catch (error) {
    return next(error);
  }
};

export const deleteNotice = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid notice ID.' });
    }

    const deleted = await Notice.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Notice not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Notice deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};
