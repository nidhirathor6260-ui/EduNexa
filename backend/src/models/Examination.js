import mongoose from 'mongoose';

export const EXAM_TYPES = ['Mid-Term', 'End-Term', 'Practical', 'Quiz', 'Internal'];

const examinationSchema = new mongoose.Schema(
  {
    examName: {
      type: String,
      required: [true, 'Examination name is required'],
      trim: true,
      maxlength: [150, 'Examination name cannot exceed 150 characters'],
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course reference is required'],
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
      maxlength: [120, 'Subject cannot exceed 120 characters'],
    },
    examType: {
      type: String,
      required: [true, 'Examination type is required'],
      enum: {
        values: EXAM_TYPES,
        message: 'Invalid examination type',
      },
    },
    examDate: {
      type: Date,
      required: [true, 'Examination date is required'],
    },
    maxMarks: {
      type: Number,
      required: [true, 'Maximum marks is required'],
      min: [1, 'Maximum marks must be at least 1'],
      max: [1000, 'Maximum marks cannot exceed 1000'],
    },
    semester: {
      type: Number,
      required: [true, 'Academic semester is required'],
      min: [1, 'Semester must be between 1 and 8'],
      max: [8, 'Semester must be between 1 and 8'],
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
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

examinationSchema.index({ course: 1, semester: 1, examDate: -1 });

const Examination = mongoose.model('Examination', examinationSchema);

export default Examination;
