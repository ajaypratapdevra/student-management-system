const express = require('express');
const controller = require('../controllers/student.controller');
const {
  validateCreate,
  validateUpdate,
  validateStudentIdParam,
} = require('../middleware/validate');

const router = express.Router();

router.param('studentId', validateStudentIdParam);

router
  .route('/')
  .get(controller.listStudents)
  .post(validateCreate, controller.createStudent);

router
  .route('/:studentId')
  .get(controller.getStudent)
  .put(validateUpdate({ partial: false }), controller.updateStudent)
  .patch(validateUpdate({ partial: true }), controller.updateStudent)
  .delete(controller.deleteStudent);

module.exports = router;
