import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import Cookies from "js-cookie";

export const ACCESS_COOKIE = "auAc_59";
export const REFRESH_COOKIE = "auRf_59";

const axiosClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 30000,
  timeoutErrorMessage: "Server time out...",
  responseType: "json",
  headers: {
    "Content-Type": "application/json",
  },
});

axiosClient.interceptors.request.use((config) => {
  const token = Cookies.get(ACCESS_COOKIE);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

interface RetriableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let refreshPromise: Promise<string | null> | null = null;

const redirectToLogin = () => {
  if (typeof window !== "undefined") {
    window.location.href = "/login";
  }
};

axiosClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    if (
      !original ||
      error.response?.status !== 401 ||
      original._retry ||
      original.url?.includes("/auth/login") ||
      original.url?.includes("/auth/refresh")
    ) {
      return Promise.reject(error);
    }

    original._retry = true;
    const refreshToken = Cookies.get(REFRESH_COOKIE);
    if (!refreshToken) {
      Cookies.remove(ACCESS_COOKIE);
      Cookies.remove(REFRESH_COOKIE);
      redirectToLogin();
      return Promise.reject(error);
    }

    try {
      if (!refreshPromise) {
        refreshPromise = axiosClient
          .post("/auth/refresh", { refreshToken })
          .then((res) => {
            const { accessToken, refreshToken: newRefreshToken } =
              res.data.data;
            Cookies.set(ACCESS_COOKIE, accessToken, {
              secure: true,
              sameSite: "Lax",
              expires: 1,
            });
            Cookies.set(REFRESH_COOKIE, newRefreshToken, {
              secure: true,
              sameSite: "Lax",
              expires: 7,
            });
            return accessToken;
          })
          .catch(() => null)
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newToken = await refreshPromise;
      if (!newToken) {
        Cookies.remove(ACCESS_COOKIE);
        Cookies.remove(REFRESH_COOKIE);
        redirectToLogin();
        return Promise.reject(error);
      }

      original.headers.Authorization = `Bearer ${newToken}`;
      return axiosClient(original);
    } catch (refreshError) {
      Cookies.remove(ACCESS_COOKIE);
      Cookies.remove(REFRESH_COOKIE);
      redirectToLogin();
      return Promise.reject(refreshError);
    }
  },
);

export default axiosClient;