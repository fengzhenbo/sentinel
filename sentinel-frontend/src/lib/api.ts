import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error);
  }
);

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
  timestamp: number;
}

// Auth API
export const authApi = {
  login: (email: string, password: string) =>
    api.post<any, ApiResponse<any>>('/auth/login', { email, password }),
  register: (email: string, password: string, nickname: string) =>
    api.post<any, ApiResponse<any>>('/auth/register', { email, password, nickname }),
  verify2FA: (email: string, code: string) =>
    api.post<any, ApiResponse<any>>(`/auth/verify-2fa?email=${email}&code=${code}`),
  getCurrentUser: () => api.get<any, ApiResponse<any>>('/auth/me'),
};

// Dashboard API
export const dashboardApi = {
  getOverview: () => api.get<any, ApiResponse<any>>('/dashboard/overview'),
  getTrades: (limit = 50) => api.get<any, ApiResponse<any>>(`/dashboard/trades?limit=${limit}`),
  getPositions: () => api.get<any, ApiResponse<any>>('/dashboard/positions'),
  getAiDecisions: (limit = 20) => api.get<any, ApiResponse<any>>(`/dashboard/ai-decisions?limit=${limit}`),
};

// Trader API
export const traderApi = {
  getAiModels: () => api.get<any, ApiResponse<any>>('/traders/ai-models'),
  createAiModel: (model: any) => api.post<any, ApiResponse<any>>('/traders/ai-models', model),
  updateAiModel: (id: number, model: any) => api.put<any, ApiResponse<any>>(`/traders/ai-models/${id}`, model),
  deleteAiModel: (id: number) => api.delete<any, ApiResponse<any>>(`/traders/ai-models/${id}`),
  getExchanges: () => api.get<any, ApiResponse<any>>('/traders/exchanges'),
  createExchange: (exchange: any) => api.post<any, ApiResponse<any>>('/traders/exchanges', exchange),
  updateExchange: (id: number, exchange: any) => api.put<any, ApiResponse<any>>(`/traders/exchanges/${id}`, exchange),
  deleteExchange: (id: number) => api.delete<any, ApiResponse<any>>(`/traders/exchanges/${id}`),
  getTraders: () => api.get<any, ApiResponse<any>>('/traders'),
  getTrader: (id: number) => api.get<any, ApiResponse<any>>(`/traders/${id}`),
  createTrader: (trader: any) => api.post<any, ApiResponse<any>>('/traders', trader),
  updateTrader: (id: number, trader: any) => api.put<any, ApiResponse<any>>(`/traders/${id}`, trader),
  deleteTrader: (id: number) => api.delete<any, ApiResponse<any>>(`/traders/${id}`),
  startTrader: (id: number) => api.post<any, ApiResponse<any>>(`/traders/${id}/start`),
  stopTrader: (id: number) => api.post<any, ApiResponse<any>>(`/traders/${id}/stop`),
};

// Strategy API
export const strategyApi = {
  getStrategies: () => api.get<any, ApiResponse<any>>('/strategies'),
  getStrategy: (id: number) => api.get<any, ApiResponse<any>>(`/strategies/${id}`),
  createStrategy: (strategy: any) => api.post<any, ApiResponse<any>>('/strategies', strategy),
  updateStrategy: (id: number, strategy: any) => api.put<any, ApiResponse<any>>(`/strategies/${id}`, strategy),
  deleteStrategy: (id: number) => api.delete<any, ApiResponse<any>>(`/strategies/${id}`),
  publishStrategy: (id: number) => api.post<any, ApiResponse<any>>(`/strategies/${id}/publish`),
};

// Backtest API
export const backtestApi = {
  getBacktestTasks: () => api.get<any, ApiResponse<any>>('/backtest'),
  getBacktestTask: (id: number) => api.get<any, ApiResponse<any>>(`/backtest/${id}`),
  runBacktest: (task: any) => api.post<any, ApiResponse<any>>('/backtest/run', task),
};

// Market API
export const marketApi = {
  getPublicStrategies: (keyword?: string, sortBy?: string) => {
    const params = new URLSearchParams();
    if (keyword) params.append('keyword', keyword);
    if (sortBy) params.append('sortBy', sortBy);
    const queryString = params.toString();
    return api.get<any, ApiResponse<any>>(`/market/strategies${queryString ? `?${queryString}` : ''}`);
  },
  subscribeStrategy: (id: number) => api.post<any, ApiResponse<any>>(`/market/strategies/${id}/subscribe`),
};

// News API
export const newsApi = {
  getNewsFeed: (limit = 50) => api.get<any, ApiResponse<any>>(`/news?limit=${limit}`),
};

export default api;
