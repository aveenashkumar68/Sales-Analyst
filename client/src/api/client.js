import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '';
const api = axios.create({
  baseURL,
  timeout: 30000,
});

export function getErrorMessage(err) {
  return err?.response?.data?.error || err?.message || 'Something went wrong.';
}

export async function checkHealth() {
  const { data } = await api.get('/api/health');
  return data;
}

export async function uploadCsv(file) {
  const form = new FormData();
  form.append('file', file);
  const { data } = await api.post('/api/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function saveRoles(id, roles) {
  const { data } = await api.post(`/api/roles/${id}`, { roles });
  return data;
}

export async function fetchKpis(id, payload) {
  const { data } = await api.post(`/api/report/${id}/kpis`, payload);
  return data;
}

export async function fetchTrend(id, payload) {
  const { data } = await api.post(`/api/report/${id}/trend`, payload);
  return data;
}

export async function fetchTop(id, payload) {
  const { data } = await api.post(`/api/report/${id}/top`, payload);
  return data;
}

export async function fetchShare(id, payload) {
  const { data } = await api.post(`/api/report/${id}/share`, payload);
  return data;
}

export async function fetchFilterOptions(id, payload) {
  const { data } = await api.post(`/api/report/${id}/filters`, payload);
  return data;
}

export async function fetchQuality(id) {
  const { data } = await api.get(`/api/quality/${id}`);
  return data;
}

export async function fetchInsights(id, payload) {
  const { data } = await api.post(`/api/insights/${id}`, payload);
  return data;
}

export async function exportCsv(id, payload, fileName = 'export') {
  const res = await api.post(`/api/export/${id}`, payload, { responseType: 'blob' });
  const url = URL.createObjectURL(res.data);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${fileName.replace(/\.csv$/i, '')}-filtered.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
