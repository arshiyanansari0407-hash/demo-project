import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/students';

export const fetchStudentsApi = async () => {
  const res = await axios.get(API_URL);
  return res.data;
};

export const saveStudentMarksApi = async (payload) => {
  const res = await axios.post(API_URL, payload);
  return res.data;
};

export const updateStudentApi = async (id, payload) => {
  const res = await axios.put('${API_URL}/${id}', payload);
  return res.data;
}

export const deleteStudentApi = async (id) => {
  const res = await axios.delete(`${API_URL}/${id}`);
  return res.data;
};