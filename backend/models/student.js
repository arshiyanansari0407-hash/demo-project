import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    indexNo: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    subjects: [
      {
        subjectName: {
          type: String,
          required: true,
          trim: true
        },
        marks: {
          type: Number,
          required: true,
          min: 0
        },
        maxMarks: {
          type: Number,
          required: true,
          min: 1,
          default: 100 
        }
      }
    ]
  },
  { timestamps: true }
);

const Student = mongoose.model('Student', studentSchema);

export default Student;