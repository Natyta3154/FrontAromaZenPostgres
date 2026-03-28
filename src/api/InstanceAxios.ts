import axios from "axios";
import { getCookie } from '../utils/cookies.ts';

const BASE_URL = import.meta.env.VITE_API_URL;

if (!BASE_URL) {
  throw new Error("VITE_API_URL no está definida");
}

const commonConfig = {
  baseURL: BASE_URL,
  withCredentials: true,
  xsrfCookieName: "csrftoken",
  xsrfHeaderName: "X-CSRFToken",
  headers: {
    "Content-Type": "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
};

// 1. Definimos las instancias
export const api = axios.create(commonConfig);
export const apiAuth = axios.create(commonConfig);
export const apiBlog = axios.create({
  ...commonConfig,
  baseURL: `${BASE_URL.replace(/\/$/, "")}/blog/`,
});

export const ADMIN_URL = `${BASE_URL.replace(/\/api\/?$/, "")}/admin/`;

// 2. Lógica de interceptores mejorada para Token Auth
const setupInterceptors = (instance: any) => {
  // Interceptor de PETICIÓN: Inyecta el token si existe
  instance.interceptors.request.use((config: any) => {
    const csrftoken = getCookie('csrftoken');
    if (csrftoken) {
      config.headers['X-CSRFToken'] = csrftoken;
    }

    const authToken = localStorage.getItem('auth_token');
    if (authToken) {
      config.headers['Authorization'] = `Bearer ${authToken}`;
    }
    return config;
  });

  // Interceptor de RESPUESTA: Maneja errores de autenticación (401)
  instance.interceptors.response.use(
    (response: any) => response,
    (error: any) => {
      if (error.response && error.response.status === 401) {
        console.warn("🔴 Sesión expirada o token inválido (401). Limpiando credenciales...");
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');

        // Opcional: Podrías forzar un reload o redirigir, 
        // pero al limpiar el token, las próximas peticiones irán como guest (AllowAny) automáticamente.
        // window.location.href = '/login'; 
      }
      return Promise.reject(error);
    }
  );
};
// 3. Aplicamos los interceptores
setupInterceptors(api);
setupInterceptors(apiAuth);
setupInterceptors(apiBlog);