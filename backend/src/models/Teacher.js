import mongoose from 'mongoose';
import { DEPARTMENTS, EMPLOYMENT_STATUSES } from '../constants/academic.js';

const teacherSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [100, 'Full name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address',
      ],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [/^[0-9+\-\s()]{10,15}$/, 'Please provide a valid phone number'],
    },
    employeeId: {
      type: String,
      required: [true, 'Employee ID is required'],
      unique: true,
      uppercase: true,
      trim: true,
      minlength: [3, 'Employee ID must be at least 3 characters'],
      maxlength: [30, 'Employee ID cannot exceed 30 characters'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      enum: {
        values: DEPARTMENTS,
        message: 'Please select a valid ABES department',
      },
    },
    qualification: {
      type: String,
      required: [true, 'Qualification is required'],
      trim: true,
      maxlength: [120, 'Qualification cannot exceed 120 characters'],
    },
    experience: {
      type: Number,
      required: [true, 'Experience in years is required'],
      min: [0, 'Experience cannot be negative'],
      max: [60, 'Experience cannot exceed 60 years'],
    },
    joiningDate: {
      type: Date,
      required: [true, 'Joining date is required'],
      default: Date.now,
    },
    profileImage: {
      type: String,
      default: '',
      trim: true,
    },
    assignedCourses: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
      },
    ],
    employmentStatus: {
      type: String,
      enum: {
        values: EMPLOYMENT_STATUSES,
        message: 'Invalid employment status',
      },
      default: 'Active',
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

teacherSchema.index({ department: 1, employmentStatus: 1 });
teacherSchema.index({ fullName: 'text', employeeId: 'text', email: 'text' });

const Teacher = mongoose.model('Teacher', teacherSchema);

export default Teacher;
