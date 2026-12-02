import { useEffect, useState } from 'react';
import StudentForm from '../components/StudentForm';
import StudentTable from '../components/StudentTable';
import {
  fetchStudentsApi,
  saveStudentMarksApi,
  updateStudentApi,
  deleteStudentApi
} from '../services/studentApi';
import { theme } from '../theme/styles';

function StudentMarksPage() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({
    indexNo: '',
    name: '',
    subjectName: '',
    marks: '',
    maxMarks: '100'
  });
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const loadStudents = async () => {
    try {
      const data = await fetchStudentsApi();
      setStudents(data);
    } catch (error) {
      console.error('Failed to fetch students:', error);
      setStatusMsg('Error fetching data from backend.');
    }
  };

  useEffect(() => {
    const initFetch = async () => {
      try {
        const data = await fetchStudentsApi();
        setStudents(data);
      } catch (error) {
        console.error('Failed to fetch students:', error);
        setStatusMsg('Error fetching data from backend.');
      }
    };

    initFetch();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg('');

    try {
      await saveStudentMarksApi({
        ...form,
        marks: Number(form.marks),
        maxMarks: Number(form.maxMarks)
      });
      setForm((prev) => ({ ...prev, subjectName: '', marks: '', maxMarks: '100' }));
      setStatusMsg('Saved');
      await loadStudents();
    } catch (error) {
      console.error('Failed to save student:', error);
      setStatusMsg('Error saving record.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate =async (id, updatePayload) => {
    setStatusMsg('');
    try {
      await updateStudentApi(id, updatePayload);
      setStatusMsg('Student record updated.');
      await loadStudents();
    } catch (error) {
      console.error('Failed to update student:',error);
      setStatusMsg(error.response?.data?.message || 'Error updating record.');
      }
  };

  const handleDelete = async (id) => {
    try {
      await deleteStudentApi(id);
      setStatusMsg('Record deleted.');
      await loadStudents();
    } catch (error) {
      console.error('Failed to delete student:', error);
      setStatusMsg('Error deleting record.');
    }
  };

  return (
    <div style={theme.container}>
      <h2>Student Marks Index</h2>
      

      <StudentForm
        form={form}
        onChange={handleChange}
        onSubmit={handleSubmit}
        loading={loading}
      />

      {statusMsg && (
        <p style={{ fontWeight: 'bold', color: '#1e40af', marginBottom: '12px' }}>
          {statusMsg}
        </p>
      )}

      <StudentTable 
      students={students} 
      onUpdate={handleUpdate}
      onDelete={handleDelete} />
    </div>
  );
}

export default StudentMarksPage;