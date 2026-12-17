const ApiError = require('../utils/ApiError');
const { STUDENT_ID_PATTERN, EMAIL_PATTERN } = require('../models/student.model');

const EDITABLE_FIELDS = ['name', 'email', 'course', 'marks'];
const ALL_FIELDS = ['studentId', ...EDITABLE_FIELDS];

const isText = (value, min, max) =>
  typeof value === 'string' && value.trim().length >= min && value.trim().length <= max;

// Each rule returns an error message, or null when the value is valid
const rules = {
  studentId: (v) =>
    typeof v === 'string' && STUDENT_ID_PATTERN.test(v.trim().toUpperCase())
      ? null
      : 'studentId must be 3-20 characters: letters, digits or hyphens',
  name: (v) => (isText(v, 2, 100) ? null : 'name must be a string of 2-100 characters'),
  email: (v) =>
    isText(v, 3, 254) && EMAIL_PATTERN.test(v.trim()) ? null : 'email must be a valid email address',
  course: (v) => (isText(v, 2, 100) ? null : 'course must be a string of 2-100 characters'),
  marks: (v) =>
    typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 100
      ? null
      : 'marks must be a number from 0 to 100',
};

function assertObjectBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'Request body must be a JSON object (Content-Type: application/json)');
  }
}

function collectErrors(body, allowed, required) {
  const errors = Object.keys(body)
    .filter((key) => !allowed.includes(key))
    .map((key) => ({ field: key, message: `${key} is not an allowed field` }));

  for (const field of allowed) {
    if (body[field] === undefined) {
      if (required.includes(field)) errors.push({ field, message: `${field} is required` });
      continue;
    }
    const message = rules[field](body[field]);
    if (message) errors.push({ field, message });
  }
  return errors;
}

function failIfAny(errors) {
  if (errors.length) throw new ApiError(400, 'Validation failed', errors);
}

// POST: every field is required
function validateCreate(req, _res, next) {
  assertObjectBody(req.body);
  failIfAny(collectErrors(req.body, ALL_FIELDS, ALL_FIELDS));
  next();
}

// PUT needs all editable fields; PATCH needs at least one
function validateUpdate({ partial }) {
  return (req, _res, next) => {
    assertObjectBody(req.body);
    const { studentId, ...changes } = req.body;

    if (studentId !== undefined && String(studentId).trim().toUpperCase() !== req.params.studentId) {
      throw new ApiError(400, 'studentId cannot be changed');
    }
    failIfAny(collectErrors(changes, EDITABLE_FIELDS, partial ? [] : EDITABLE_FIELDS));
    if (Object.keys(changes).length === 0) {
      throw new ApiError(400, 'Provide at least one field to update');
    }

    req.body = changes;
    next();
  };
}

// Normalizes and checks the :studentId URL parameter
function validateStudentIdParam(req, _res, next, value) {
  const studentId = value.trim().toUpperCase();
  const message = rules.studentId(studentId);
  if (message) return next(new ApiError(400, message));
  req.params.studentId = studentId;
  return next();
}

module.exports = { validateCreate, validateUpdate, validateStudentIdParam };
