import mongoose from 'mongoose';
import { DEPARTMENTS } from '../constants/academic.js';

export const NOTICE_TARGET_ROLES = ['All', 'Admin', 'Teacher', 'Student'];
export const NOTICE_STATUSES = ['Draft', 'Published', 'Archived'];

const noticeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Notice title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    description: {
      type: String,
      required: [true, 'Notice description is required'],
      trim: true,
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    targetRole: {
      type: String,
      enum: {
        values: NOTICE_TARGET_ROLES,
        message: 'Invalid target role',
      },
      default: 'All',
    },
    targetDepartment: {
      type: String,
      enum: {
        values: ['All', ...DEPARTMENTS],
        message: 'Invalid target department',
      },
      default: 'All',
    },
    publishDate: {
      type: Date,
      default: Date.now,
    },
    expiryDate: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: {
        values: NOTICE_STATUSES,
        message: 'Invalid notice status',
      },
      default: 'Published',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

noticeSchema.index({ status: 1, targetRole: 1, targetDepartment: 1, publishDate: -1 });

const Notice = mongoose.model('Notice', noticeSchema);

export default Notice;
