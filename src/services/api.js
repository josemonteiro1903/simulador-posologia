
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json'
  }
});

export async function calculatePharmacokinetics(parameters) {
  const response = await api.post('/simulate', parameters);
  return response.data;
}

export async function getMedications() {
  const response = await api.get('/medications');
  return response.data;
}

export async function saveMedication(medication) {
  const response = await api.post('/medications', medication);
  return response.data;
}

export async function getSimulationHistory() {
  const response = await api.get('/history');
  return response.data;
}

export default api;
