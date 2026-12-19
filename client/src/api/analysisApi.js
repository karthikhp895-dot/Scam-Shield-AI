import apiClient from './client.js';

export const analyzeContentRequest = async ({ inputText, inputUrl }) => {
  const response = await apiClient.post('/analyze', {
    inputText,
    inputUrl,
  });
  return response.data.data.analysis;
};

export const getAnalysesRequest = async ({ page = 1, limit = 10, risk = '' } = {}) => {
  const params = { page, limit };
  if (risk) {
    params.risk = risk;
  }
  const response = await apiClient.get('/analyses', { params });
  return response.data.data;
};

export const getAnalysisByIdRequest = async (id) => {
  const response = await apiClient.get(`/analyses/${id}`);
  return response.data.data.analysis;
};

export const deleteAnalysisRequest = async (id) => {
  const response = await apiClient.delete(`/analyses/${id}`);
  return response.data;
};

export const reportScamRequest = async (id, { reportNote = '', reportedAsScam = true }) => {
  const response = await apiClient.patch(`/analyses/${id}/report`, {
    reportNote,
    reportedAsScam,
  });
  return response.data.data.analysis;
};

export const getStatsRequest = async () => {
  const response = await apiClient.get('/stats');
  return response.data.data;
};
