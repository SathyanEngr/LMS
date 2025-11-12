import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const fetchEntities = async (entityName: string, page = 1, limit = 10) => {
  const response = await api.get(`/api/${entityName}?_page=${page}&_limit=${limit}`);
  // Normalize common API shapes into { items: Array, totalPages: number }
  const data = response.data;

  let items: any[] = [];
  // If the backend returns a plain array
  if (Array.isArray(data)) {
    items = data;
  } else if (data && Array.isArray(data.items)) {
    // If backend already returns { items, totalPages }
    items = data.items;
  } else if (data && Array.isArray(data.data)) {
    // Some APIs nest under `data` key
    items = data.data;
  } else {
    // Fallback: attempt to coerce to array if possible
    items = [];
  }

  // Determine total count / pages using headers or payload
  const totalCountHeader = response.headers?.['x-total-count'];
  let total = 0;
  let totalPages = 1;

  if (typeof totalCountHeader !== 'undefined') {
    total = parseInt(totalCountHeader, 10) || 0;
    totalPages = Math.max(1, Math.ceil(total / limit));
  } else if (data && data.pagination && typeof data.pagination.totalCount === 'number') {
    // API shape: { data: [], pagination: { totalCount, totalPages } }
    total = data.pagination.totalCount;
    totalPages = typeof data.pagination.totalPages === 'number' ? Math.max(1, data.pagination.totalPages) : Math.max(1, Math.ceil(total / limit));
  } else if (data && typeof data.totalItems === 'number') {
    total = data.totalItems;
    totalPages = typeof data.totalPages === 'number' ? Math.max(1, data.totalPages) : Math.max(1, Math.ceil(total / limit));
  } else if (data && typeof data.total === 'number') {
    total = data.total;
    totalPages = Math.max(1, Math.ceil(total / limit));
  } else {
    total = items.length;
    totalPages = Math.max(1, Math.ceil(total / limit));
  }

  return { items, totalPages };
};

export const fetchEntityById = async (entityName: string, id: string) => {
  const response = await api.get(`/api/${entityName}/${id}`);
  return response.data;
};

export const createEntity = async (entityName: string, data: any) => {
  const response = await api.post(`/api/${entityName}`, data);
  return response.data;
};

export const updateEntity = async (entityName: string, id: string, data: any) => {
  const response = await api.put(`/api/${entityName}/${id}`, data);
  return response.data;
};

export const patchEntity = async (entityName: string, id: string, data: any) => {
  const response = await api.patch(`/api/${entityName}/${id}`, data);
  return response.data;
};

export const deleteEntity = async (entityName: string, id: string) => {
  const response = await api.delete(`/api/${entityName}/${id}`);
  return response.data;
};