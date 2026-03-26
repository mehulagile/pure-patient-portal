import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { API_BASE, LocalStorageKeys } from '@/utils/constants';
import { useAuthStore } from './authStore';

const apiInstance: AxiosInstance = axios.create({
  baseURL: API_BASE,
});

export function setAxiosInterceptor() {
  const { loaderChange, authFail } = useAuthStore.getState().actions;

  apiInstance.interceptors.request.use(
    (config) => {
      loaderChange(true);
      const tokenStr = localStorage.getItem(LocalStorageKeys.accessToken);
      if (tokenStr) {
        const token = JSON.parse(tokenStr);
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
      return config;
    },
    (error) => {
      loaderChange(false);
      return Promise.reject(error);
    }
  );

  apiInstance.interceptors.response.use(
    (response: AxiosResponse) => {
      loaderChange(false);
      return response?.data;
    },
    (err) => {
      loaderChange(false);

      if (err.response) {
        if (err.response.status === 401 || err.response.status === 403) {
          authFail();
        }
        return Promise.reject(err);
      } else if (err.request) {
        return Promise.reject({
          response: {
            data: {
              message: 'Something went wrong, Please try again later!!!',
            },
          },
        });
      }
      return Promise.reject(err);
    }
  );
}

export default apiInstance;
