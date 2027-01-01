import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: `${process.env.REACT_APP_API_URL}/api`,
});

// Request Interceptor: pick the right token per route and skip /admin/login
axiosInstance.interceptors.request.use(
  (config) => {
    const url = config.url || '';
    const isAdminRequest =
      url.startsWith('/admin') || window.location.pathname.startsWith('/admin');
    const isAuthLogin = url.startsWith('/admin/login');

    if (!isAuthLogin) {
      const token = localStorage.getItem(isAdminRequest ? 'adminToken' : 'patientToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: safe session eviction
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const isPatientRoute = !window.location.pathname.startsWith('/admin');

      if (isPatientRoute) {
        localStorage.removeItem('patientToken');
        localStorage.removeItem('patientData');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;