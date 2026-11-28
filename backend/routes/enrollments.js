const express = require('express');
const mongoose = require('mongoose');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { HttpError, cleanString } = require('../utils/httpError');

const router = express.Router();

function toDto(enrollment) {
  return {
    _id: enrollment._id,
    enrolledAt: enrollment.createdAt,
    student: enrollment.student,
    course: enrollment.course,
  };
}

// GET /api/enrollments?courseId=CIS%203339&studentId=1001
router.get('/', async (req, res) => {
  const filter = {};
  const courseId = cleanString(req.query.courseId);
  const studentId = cleanString(req.query.studentId);

  if (courseId) {
    const course = await Course.findOne({ courseId: Course.normalizeCourseId(courseId) }).lean();
    if (!course) throw new HttpError(404, `No course found with ID ${Course.normalizeCourseId(courseId)}.`);
    filter.course = course._id;
  }
  if (studentId) {
    const student = await Student.findOne({ studentId }).lean();
    if (!student) throw new HttpError(404, `No student found with ID ${studentId}.`);
    filter.student = student._id;
  }

  const enrollments = await Enrollment.find(filter).populate('student').populate('course').sort({ createdAt: 1 }).lean();
  res.json(enrollments.filter((e) => e.student && e.course).map(toDto));
});

// POST /api/enrollments  { studentId, courseId }
router.post('/', async (req, res) => {
  const body = req.body ?? {};
  const studentId = cleanString(body.studentId);
  const courseId = Course.normalizeCourseId(cleanString(body.courseId));

  const details = {};
  if (!studentId) details.studentId = 'Select a student.';
  if (!courseId) details.courseId = 'Select a course.';
  if (Object.keys(details).length) throw new HttpError(400, 'Select both a student and a course.', details);

  const [student, course] = await Promise.all([
    Student.findOne({ studentId }).lean(),
    Course.findOne({ courseId }).lean(),
  ]);
  if (!student) throw new HttpError(404, `No student found with ID ${studentId}.`, { studentId: 'That student no longer exists.' });
  if (!course) throw new HttpError(404, `No course found with ID ${courseId}.`, { courseId: 'That course no longer exists.' });

  if (await Enrollment.exists({ student: student._id, course: course._id })) {
    throw new HttpError(409, `${student.name} is already enrolled in ${course.courseId}.`);
  }

  const enrollment = await Enrollment.create({ student: student._id, course: course._id });
  res.status(201).json({
    message: `${student.name} enrolled in ${course.courseId}.`,
    enrollment: toDto({ ...enrollment.toObject(), student, course }),
  });
});

// DELETE /api/enrollments/:id  -> unenroll
router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'Invalid enrollment ID.');
  const enrollment = await Enrollment.findByIdAndDelete(req.params.id).populate('student').populate('course');
  if (!enrollment) throw new HttpError(404, 'Enrollment not found.');
  const who = enrollment.student?.name || 'Student';
  const what = enrollment.course?.courseId || 'the course';
  res.json({ message: `${who} removed from ${what}.`, enrollment: toDto(enrollment.toObject()) });
});

module.exports = router;
