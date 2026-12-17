const mongoose = require('mongoose');

const STUDENT_ID_PATTERN = /^[A-Z0-9-]{3,20}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const studentSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      trim: true,
      uppercase: true,
      match: STUDENT_ID_PATTERN,
    },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      match: EMAIL_PATTERN,
    },
    course: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    marks: { type: Number, required: true, min: 0, max: 100 },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      // Hide MongoDB's internal _id; studentId is the public identifier
      transform: (_doc, ret) => {
        delete ret._id;
        return ret;
      },
    },
  }
);

module.exports = mongoose.model('Student', studentSchema);
module.exports.STUDENT_ID_PATTERN = STUDENT_ID_PATTERN;
module.exports.EMAIL_PATTERN = EMAIL_PATTERN;
