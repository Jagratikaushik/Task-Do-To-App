import axios from 'axios';

const API_URL = 'http://localhost:5226/api/tasks';

export interface TaskRequest {
  description: string;
  isCompleted: boolean;
  priority?: 'Low' | 'Medium' | 'High' | 'Urgent';
  category?: string;
  dueDate?: string;
}

export const getTasks = (category?: string, completed?: boolean) => {
  const params = new URLSearchParams();
  if (category && category !== 'all') params.append('category', category);
  if (completed !== undefined) params.append('completed', completed.toString());
  
  return axios.get(`${API_URL}${params.toString() ? '?' + params.toString() : ''}`);
};

export const createTask = (task: TaskRequest) => axios.post(API_URL, task);
export const updateTask = (id: string, task: any) => axios.put(`${API_URL}/${id}`, task);
export const deleteTask = (id: string) => axios.delete(`${API_URL}/${id}`);