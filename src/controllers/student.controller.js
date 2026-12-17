const Student = require('../models/student.model');
const ApiError = require('../utils/ApiError');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const notFound = (studentId) => new ApiError(404, `Student ${studentId} not found`);

function toPositiveInt(value, fallback, max) {
  const number = Number.parseInt(value, 10);
  if (!Number.isInteger(number) || number < 1) return fallback;
  return Math.min(number, max);
}

// Express 5 forwards rejected promises to the error handler automatically

async function createStudent(req, res) {
  const student = await Student.create(req.body);
  res
    .status(201)
    .location(`/api/students/${student.studentId}`)
    .json({ success: true, data: student });
}

async function listStudents(req, res) {
  const page = toPositiveInt(req.query.page, 1, 100000);
  const limit = toPositiveInt(req.query.limit, 50, 100);
  const filter = {};

  if (typeof req.query.course === 'string' && req.query.course.trim()) {
    filter.course = new RegExp(`^${escapeRegex(req.query.course.trim())}$`, 'i');
  }
  if (typeof req.query.search === 'string' && req.query.search.trim()) {
    const term = new RegExp(escapeRegex(req.query.search.trim()), 'i');
    filter.$or = [{ studentId: term }, { name: term }, { email: term }];
  }

  const [students, total] = await Promise.all([
    Student.find(filter)
      .sort({ studentId: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Student.countDocuments(filter),
  ]);

  res.json({ success: true, data: students, pagination: { page, limit, total } });
}

async function getStudent(req, res) {
  const { studentId } = req.params;
  const student = await Student.findOne({ studentId });
  if (!student) throw notFound(studentId);
  res.json({ success: true, data: student });
}

// Used by both PUT and PATCH; validation middleware decides what is required
async function updateStudent(req, res) {
  const { studentId } = req.params;
  const student = await Student.findOneAndUpdate(
    { studentId },
    { $set: req.body },
    { returnDocument: 'after', runValidators: true }
  );
  if (!student) throw notFound(studentId);
  res.json({ success: true, data: student });
}

async function deleteStudent(req, res) {
  const { studentId } = req.params;
  const student = await Student.findOneAndDelete({ studentId });
  if (!student) throw notFound(studentId);
  res.json({ success: true, message: `Student ${studentId} deleted`, data: student });
}

module.exports = { createStudent, listStudents, getStudent, updateStudent, deleteStudent };
