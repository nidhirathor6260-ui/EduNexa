import mongoose from 'mongoose';
import { DEPARTMENTS, COURSE_STATUSES } from '../constants/academic.js';

const courseSchema = new mongoose.Schema(
  {
    courseName: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
      minlength: [2, 'Course name must be at least 2 characters'],
      maxlength: [120, 'Course name cannot exceed 120 characters'],
    },
    courseCode: {
      type: String,
      required: [true, 'Course code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      minlength: [2, 'Course code must be at least 2 characters'],
      maxlength: [25, 'Course code cannot exceed 25 characters'],
    },
    description: {
      type: String,
      required: [true, 'Course description is required'],
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      enum: {
        values: DEPARTMENTS,
        message: 'Please select a valid ABES department',
      },
    },
    duration: {
      type: String,
      required: [true, 'Duration is required'],
      trim: true,
      default: '1 Semester',
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: [1, 'Semester must be between 1 and 8'],
      max: [8, 'Semester must be between 1 and 8'],
    },
    assignedTeachers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Teacher',
      },
    ],
    enrolledStudents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
      },
    ],
    status: {
      type: String,
      enum: {
        values: COURSE_STATUSES,
        message: 'Invalid course status',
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

courseSchema.index({ department: 1, semester: 1, status: 1 });
courseSchema.index({ courseName: 'text', courseCode: 'text' });

const Course = mongoose.model('Course', courseSchema);

export default Course;
