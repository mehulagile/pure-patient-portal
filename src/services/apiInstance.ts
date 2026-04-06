import { AxiosResponse } from "axios";
import { LocalStorageKeys } from "@/utils/constants";
import { useAuthStore } from "./authStore";
import {
  httpClient,
  registerEncryptionInterceptors,
  tryDecryptErrorResponse,
} from "./httpClient";

export function setAxiosInterceptor() {
  const { loaderChange, authFail } = useAuthStore.getState().actions;

  httpClient.interceptors.request.use(
    (config) => {
      loaderChange(true);
      const tokenStr = localStorage.getItem(LocalStorageKeys.accessToken);
      if (tokenStr) {
        const token = JSON.parse(tokenStr) as unknown;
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

  /**
   * Axios runs response interceptors in registration order. Decrypt must run before unwrap,
   * otherwise unwrap returns `response.data` first and the decrypt step sees a plain object
   * (and checks `response.data`, missing top-level `{ payload }`).
   */
  registerEncryptionInterceptors(httpClient);

  httpClient.interceptors.response.use(
    (response: AxiosResponse) => {
      loaderChange(false);
      return response?.data;
    },
    (err) => {
      loaderChange(false);
      tryDecryptErrorResponse(err);

      if (err.response) {
        if (err.response.status === 401 || err.response.status === 403) {
          authFail();
        }
        return Promise.reject(err);
      }
      if (err.request) {
        return Promise.reject({
          response: {
            data: {
              message: "Something went wrong, Please try again later!!!",
            },
          },
        });
      }
      return Promise.reject(err);
    }
  );
}

export default httpClient;
