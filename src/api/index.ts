import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export const analyzeImage = async (file: File) => {
  const formData = new FormData();
  formData.append('image', file);
  const response = await axios.post(`${API_BASE_URL}/analyze`, formData);
  return response.data;
};

export const enrollStudent = async (studentData: any, file: File) => {
  const formData = new FormData();
  formData.append('name', studentData.name);
  formData.append('roll_number', studentData.roll_number);
  formData.append('batch', studentData.batch);
  formData.append('department', studentData.department);
  formData.append('image', file);
  
  const response = await axios.post(`${API_BASE_URL}/enroll`, formData);
  return response.data;
};
