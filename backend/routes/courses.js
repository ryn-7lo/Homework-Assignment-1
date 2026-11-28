const express = require('express');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { HttpError, cleanString } = require('../utils/httpError');

const router = express.Router();

async function findCourseOr404(courseId) {
  const normalized = Course.normalizeCourseId(cleanString(courseId));
  const course = await Course.findOne({ courseId: normalized });
  if (!course) throw new HttpError(404, `No course found with ID ${normalized}.`);
  return course;
}

// GET /api/courses -> all courses with their current enrollment count
router.get('/', async (req, res) => {
  const [courses, counts] = await Promise.all([
    Course.find().sort({ courseId: 1 }).lean(),
    Enrollment.aggregate([{ $group: { _id: '$course', count: { $sum: 1 } } }]),
  ]);
  const countByCourse = new Map(counts.map((c) => [String(c._id), c.count]));
  res.json(courses.map((course) => ({ ...course, enrollmentCount: countByCourse.get(String(course._id)) || 0 })));
});

// GET /api/courses/:courseId
router.get('/:courseId', async (req, res) => {
  const course = await findCourseOr404(req.params.courseId);
  res.json(course);
});

// GET /api/courses/:courseId/students -> roster for one course
router.get('/:courseId/students', async (req, res) => {
  const course = await findCourseOr404(req.params.courseId);
  const enrollments = await Enrollment.find({ course: course._id }).populate('student').lean();
  const students = enrollments
    .filter((e) => e.student) // defensive: ignore any dangling reference
    .map((e) => ({ ...e.student, enrollmentId: e._id, enrolledAt: e.createdAt }))
    .sort((a, b) => a.name.localeCompare(b.name));
  res.json({ course, students });
});

// POST /api/courses  { courseId, courseName }
router.post('/', async (req, res) => {
  const body = req.body ?? {};
  const course = new Course({
    courseId: cleanString(body.courseId),
    courseName: cleanString(body.courseName),
  });
  await course.validate();

  if (await Course.exists({ courseId: course.courseId })) {
    const message = `A course with ID ${course.courseId} already exists.`;
    throw new HttpError(409, message, { courseId: message });
  }

  await course.save();
  res.status(201).json({ message: `Course ${course.courseId} added.`, course: { ...course.toObject(), enrollmentCount: 0 } });
});

// DELETE /api/courses/:courseId -> also removes that course's enrollments
router.delete('/:courseId', async (req, res) => {
  const course = await findCourseOr404(req.params.courseId);
  const { deletedCount } = await Enrollment.deleteMany({ course: course._id });
  await course.deleteOne();
  res.json({
    message: `Course ${course.courseId} deleted${deletedCount ? ` along with ${deletedCount} enrollment(s)` : ''}.`,
    course,
    removedEnrollments: deletedCount,
  });
});

module.exports = router;
