import express from 'express';
import {
  getStudents,
  addStudentMarks,
  updateStudent,
  deleteStudent
} from '../controllers/studentController.js';

const router = express.Router();

router.get('/', getStudents);
router.post('/', addStudentMarks);
router.put('/:id', updateStudent);
router.delete('/:id', deleteStudent);

export default router;