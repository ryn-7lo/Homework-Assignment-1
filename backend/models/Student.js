const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required.'],
      trim: true,
      maxlength: [100, 'Name must be 100 characters or fewer.'],
    },
    studentId: {
      type: String,
      required: [true, 'Student ID is required.'],
      trim: true,
      unique: true,
      match: [/^\d{1,10}$/, 'Student ID must be 1 to 10 digits.'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required.'],
      trim: true,
      validate: {
        validator: (v) => /^[0-9()+.\-\s]{7,20}$/.test(v) && (v.match(/\d/g) || []).length >= 7,
        message: 'Phone must contain at least 7 digits (e.g. 555-1234).',
      },
    },
    zip: {
      type: String,
      required: [true, 'ZIP code is required.'],
      trim: true,
      match: [/^\d{5}(-\d{4})?$/, 'ZIP code must be 5 digits (or ZIP+4, e.g. 77001-1234).'],
    },
  },
  { timestamps: true, versionKey: false }
);

studentSchema.index({ name: 1 });

module.exports = mongoose.model('Student', studentSchema);
