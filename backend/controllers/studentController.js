import Student from '../models/student.js';

// @desc    Get all students
// @route   GET /api/students
export const getStudents = async (req, res) => {
  try {
    const students = await Student.find().sort({ indexNo: 1 });
    res.status(200).json(students);
  } catch (error) {
    console.error('GET /api/students error:', error);
    res.status(500).json({ message: 'Failed to fetch students', error: error.message });
  }
};

// @desc    Add a new student or append/update a subject on an existing indexNo
// @route   POST /api/students
export const addStudentMarks = async (req, res) => {
  try {
    const { indexNo, name, subjectName, marks, maxMarks } = req.body;

    if (!indexNo || !name || !subjectName || marks === undefined || marks === '') {
      return res.status(400).json({ message: 'Index No, Name, Subject, and Marks are required' });
    }

    const cleanIndexNo = String(indexNo).trim();
    const cleanName = String(name).trim();
    const cleanSubject = String(subjectName).trim();
    const numericMarks = Number(marks);
    const numericMaxMarks =
      maxMarks === undefined || maxMarks === '' ? 100 : Number(maxMarks);

    if (Number.isNaN(numericMarks) || Number.isNaN(numericMaxMarks)) {
      return res.status(400).json({ message: 'Marks and Total Marks must be valid numbers' });
    }

    if (numericMarks < 0 || numericMaxMarks <= 0) {
      return res.status(400).json({ message: 'Marks must be non-negative and Total Marks must be greater than 0' });
    }

    if (numericMarks > numericMaxMarks) {
      return res.status(400).json({ message: 'Obtained marks cannot exceed total marks' });
    }

    let student = await Student.findOne({ indexNo: cleanIndexNo });

    if (student) {
      if (cleanName) {
        student.name = cleanName;
      }

      // Ensure older subjects in the array have a valid maxMarks value before saving
      student.subjects.forEach((sub) => {
        if (!sub.maxMarks || Number(sub.maxMarks) <= 0) {
          sub.maxMarks = 100;
        }
        if (sub.marks === undefined || sub.marks === null || Number.isNaN(Number(sub.marks))) {
          sub.marks = 0;
        }
      });

      const existingSubject = student.subjects.find(
        (sub) => sub.subjectName.toLowerCase() === cleanSubject.toLowerCase()
      );

      if (existingSubject) {
        existingSubject.marks = numericMarks;
        existingSubject.maxMarks = numericMaxMarks;
      } else {
        student.subjects.push({
          subjectName: cleanSubject,
          marks: numericMarks,
          maxMarks: numericMaxMarks
        });
      }

      await student.save();
    } else {
      student = await Student.create({
        indexNo: cleanIndexNo,
        name: cleanName,
        subjects: [
          {
            subjectName: cleanSubject,
            marks: numericMarks,
            maxMarks: numericMaxMarks
          }
        ]
      });
    }

    res.status(201).json(student);
  } catch (error) {
    console.error('POST /api/students error:', error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }

    res.status(500).json({ message: 'Failed to save student record', error: error.message });
  }
};

// @desc    Update a student's details or subjects
// @route   PUT /api/students/:id
export const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { indexNo, name, subjects } = req.body;

    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    if (indexNo !== undefined) {
      const cleanIndexNo = String(indexNo).trim();
      if (!cleanIndexNo) {
        return res.status(400).json({ message: 'Index No cannot be empty' });
      }

      const duplicate = await Student.findOne({
        indexNo: cleanIndexNo,
        _id: { $ne: id }
      });
      if (duplicate) {
        return res.status(400).json({ message: 'Another student already uses this Index No' });
      }

      student.indexNo = cleanIndexNo;
    }

    if (name !== undefined) {
      const cleanName = String(name).trim();
      if (!cleanName) {
        return res.status(400).json({ message: 'Student Name cannot be empty' });
      }
      student.name = cleanName;
    }

    if (Array.isArray(subjects)) {
      if (subjects.length === 0) {
        return res.status(400).json({ message: 'At least one subject is required' });
      }

      const normalizedSubjects = [];

      for (const sub of subjects) {
        const cleanSubject = String(sub.subjectName || '').trim();
        const numericMarks = Number(sub.marks);
        const numericMaxMarks =
          sub.maxMarks === undefined || sub.maxMarks === '' ? 100 : Number(sub.maxMarks);

        if (!cleanSubject) {
          return res.status(400).json({ message: 'Subject name cannot be empty' });
        }
        if (Number.isNaN(numericMarks) || Number.isNaN(numericMaxMarks)) {
          return res.status(400).json({ message: 'Marks and Total Marks must be valid numbers' });
        }
        if (numericMarks < 0 || numericMaxMarks <= 0) {
          return res
            .status(400)
            .json({ message: 'Marks must be non-negative and Total Marks must be greater than 0' });
        }
        if (numericMarks > numericMaxMarks) {
          return res
            .status(400)
            .json({ message: `Obtained marks cannot exceed total marks for ${cleanSubject}` });
        }

        normalizedSubjects.push({
          _id: sub._id,
          subjectName: cleanSubject,
          marks: numericMarks,
          maxMarks: numericMaxMarks
        });
      }

      student.subjects = normalizedSubjects;
    }

    await student.save();
    res.status(200).json(student);
  } catch (error) {
    console.error('PUT /api/students/:id error:', error);

    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid student ID' });
    }
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }

    res.status(500).json({ message: 'Failed to update student record', error: error.message });
  }
};

// @desc    Delete a student record
// @route   DELETE /api/students/:id
export const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.status(200).json({ message: 'Student deleted successfully' });
  } catch (error) {
    console.error('DELETE /api/students/:id error:', error);
    res.status(500).json({ message: 'Failed to delete student', error: error.message });
  }
};