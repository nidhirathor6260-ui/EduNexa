import mongoose from 'mongoose';

export const DEPARTMENTS = [
  'CSE',
  'CSE-AIML',
  'CSE-DS',
  'ECE',
  'ELCE',
  'ME',
  'MCA',
  'MBA',
  'BCA',
];

export const COURSES = ['B.Tech', 'M.Tech', 'MCA', 'MBA', 'BCA'];
export const GENDERS = ['Male', 'Female', 'Other'];
export const ENROLLMENT_STATUSES = ['Active', 'On Leave', 'Graduated', 'Suspended'];

const studentSchema = new mongoose.Schema(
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
    rollNumber: {
      type: String,
      required: [true, 'Roll number is required'],
      unique: true,
      uppercase: true,
      trim: true,
      minlength: [3, 'Roll number must be at least 3 characters'],
      maxlength: [30, 'Roll number cannot exceed 30 characters'],
    },
    dateOfBirth: {
      type: Date,
      required: [true, 'Date of birth is required'],
    },
    gender: {
      type: String,
      required: [true, 'Gender is required'],
      enum: {
        values: GENDERS,
        message: 'Gender must be Male, Female, or Other',
      },
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
      maxlength: [300, 'Address cannot exceed 300 characters'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      enum: {
        values: DEPARTMENTS,
        message: 'Please select a valid ABES department',
      },
    },
    course: {
      type: String,
      required: [true, 'Course is required'],
      enum: {
        values: COURSES,
        message: 'Please select a valid course',
      },
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: [1, 'Semester must be between 1 and 8'],
      max: [8, 'Semester must be between 1 and 8'],
    },
    admissionDate: {
      type: Date,
      required: [true, 'Admission date is required'],
      default: Date.now,
    },
    profileImage: {
      type: String,
      default: '',
      trim: true,
    },
    enrollmentStatus: {
      type: String,
      enum: {
        values: ENROLLMENT_STATUSES,
        message: 'Invalid enrollment status',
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

studentSchema.index({ department: 1, semester: 1, enrollmentStatus: 1 });
studentSchema.index({ fullName: 'text', rollNumber: 'text', email: 'text' });

const Student = mongoose.model('Student', studentSchema);

export default Student;
