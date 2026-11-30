import axios from "axios";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://perfectfit-be.onrender.com/api";

export const getServerUrl = (path = "") => {
  if (path.startsWith("http")) return path;

  const base =
    import.meta.env.VITE_API_DOMAIN ||
    "https://perfectfit-be.onrender.com";

  return `${base}${path}`;
};


// TOKEN MANAGEMENT

export const saveTokens = (data) => {
  sessionStorage.setItem("access_token", data.access);

  if (data.refresh) {
    sessionStorage.setItem("refresh_token", data.refresh);
  }
};

export const clearTokens = () => {
  sessionStorage.removeItem("access_token");
  sessionStorage.removeItem("refresh_token");

  window.dispatchEvent(new Event("auth:logout"));
};


// NORMAL API INSTANCE

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});


// AUTHENTICATION API INSTANCE

export const authApi = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});


// ADD ACCESS TOKEN TO REQUEST

api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("access_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },

  (error) => Promise.reject(error)
);


// AUTO REFRESH TOKEN

let refreshPromise = null;

api.interceptors.response.use(
  (response) => response,

  async (error) => {
      if (error.response?.status === 403) {

    let data = error.response.data;

    // Protected image requests may return a Blob
    if (data instanceof Blob) {

      try {
        data = JSON.parse(await data.text());
      } catch {
        data = null;
      }

    }

    const code = data?.code;

    const restrictedCodes = [
      "access_expired",
      "company_inactive",
      "company_not_found",
    ];

    const token = sessionStorage.getItem("access_token");

    const requestToken =
      error.config?.headers?.Authorization;

    if (
      restrictedCodes.includes(code) &&
      token &&
      requestToken === `Bearer ${token}`
    ) {

      window.dispatchEvent(

        new CustomEvent("auth:access-denied", {

          detail: { code },

        })

      );

    }

  return Promise.reject(error);

}
    const originalRequest = error.config;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    const refreshToken =
      sessionStorage.getItem("refresh_token");

    if (!refreshToken) {
      clearTokens();
      return Promise.reject(error);
    }

    try {
      if (!refreshPromise) {
        refreshPromise = authApi
          .post("/auth/refresh/", {
            refresh: refreshToken,
          })
          .then(({ data }) => {
            if (
              sessionStorage.getItem("refresh_token") !==
              refreshToken
            ) {
              throw new Error("Session changed");
            }

            saveTokens(data);

            return data.access;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newAccessToken = await refreshPromise;

      originalRequest.headers.Authorization =
        `Bearer ${newAccessToken}`;

      return api(originalRequest);

    } catch (refreshError) {
      if (
        sessionStorage.getItem("refresh_token") ===
        refreshToken
      ) {
        clearTokens();
      }

      return Promise.reject(refreshError);
    }
  }
);

export const downloadFile = async (url, filename) => {
  const response = await api.get(url, {
    responseType: "blob",
  });

  const blob = new Blob([response.data], {
    type: response.headers["content-type"],
  });

  const objectUrl = window.URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = objectUrl;
  link.download = filename;

  document.body.appendChild(link);

  link.click();
  link.remove();

  setTimeout(() => {
    window.URL.revokeObjectURL(objectUrl);
  }, 1000);
};

export default api;