const mongoose = require('mongoose');

/** "cis   3339 " -> "CIS 3339" so the same course can't be added twice with different spacing/case. */
function normalizeCourseId(value) {
  if (typeof value !== 'string') return value;
  return value.trim().replace(/\s+/g, ' ').toUpperCase();
}

const courseSchema = new mongoose.Schema(
  {
    courseId: {
      type: String,
      required: [true, 'Course ID is required.'],
      unique: true,
      set: normalizeCourseId,
      match: [
        /^[A-Z0-9][A-Z0-9 -]{0,19}$/,
        'Course ID may contain letters, numbers, spaces and hyphens (max 20 characters).',
      ],
    },
    courseName: {
      type: String,
      required: [true, 'Course name is required.'],
      trim: true,
      maxlength: [150, 'Course name must be 150 characters or fewer.'],
    },
  },
  { timestamps: true, versionKey: false }
);

const Course = mongoose.model('Course', courseSchema);
Course.normalizeCourseId = normalizeCourseId;

module.exports = Course;
