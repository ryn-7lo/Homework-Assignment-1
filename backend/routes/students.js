const express = require('express');
const Student = require('../models/Student');
const Enrollment = require('../models/Enrollment');
const { HttpError, escapeRegex, cleanString } = require('../utils/httpError');

const router = express.Router();

async function findStudentOr404(studentId) {
  const student = await Student.findOne({ studentId: cleanString(studentId) });
  if (!student) throw new HttpError(404, `No student found with ID ${cleanString(studentId)}.`);
  return student;
}

// GET /api/students?search=jo  -> all students, or those whose name contains / ID equals the search term
router.get('/', async (req, res) => {
  const search = cleanString(req.query.search);
  const filter = search
    ? { $or: [{ name: { $regex: escapeRegex(search), $options: 'i' } }, { studentId: search }] }
    : {};
  const students = await Student.find(filter).sort({ name: 1, studentId: 1 }).lean();
  res.json(students);
});

// GET /api/students/:studentId
router.get('/:studentId', async (req, res) => {
  const student = await findStudentOr404(req.params.studentId);
  res.json(student);
});

// POST /api/students  { name, studentId, phone, zip }
router.post('/', async (req, res) => {
  const body = req.body ?? {};
  const student = new Student({
    name: cleanString(body.name),
    studentId: cleanString(body.studentId),
    phone: cleanString(body.phone),
    zip: cleanString(body.zip),
  });
  await student.validate(); // -> 400 with per-field details

  if (await Student.exists({ studentId: student.studentId })) {
    const message = `A student with ID ${student.studentId} already exists.`;
    throw new HttpError(409, message, { studentId: message });
  }

  await student.save();
  res.status(201).json({ message: `Student ${student.name} added.`, student });
});

// DELETE /api/students/:studentId  -> also removes that student's enrollments
router.delete('/:studentId', async (req, res) => {
  const student = await findStudentOr404(req.params.studentId);
  const { deletedCount } = await Enrollment.deleteMany({ student: student._id });
  await student.deleteOne();
  res.json({
    message: `Student ${student.name} deleted${deletedCount ? ` along with ${deletedCount} enrollment(s)` : ''}.`,
    student,
    removedEnrollments: deletedCount,
  });
});

module.exports = router;
