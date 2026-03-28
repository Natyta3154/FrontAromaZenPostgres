// src/services/UsuarioService.ts
import { apiAuth } from '../api/InstanceAxios';

export const loginRequest = async (email: string, pass: string) => {
    // Django SimpleJWT espera 'username'.
    const { data } = await apiAuth.post('auth/login/', {
        username: email,
        password: pass
    });

    // Almacenamos el token de acceso (access) y el de refresco (refresh) si los necesitamos
    const token = data.access || data.token;
    if (data.refresh) localStorage.setItem('refresh_token', data.refresh);

    if (token) {
        localStorage.setItem('auth_token', token);
    } else {
        // console.log("Campos recibidos:", Object.keys(data));
    }

    return data;
};

export const logoutRequest = async () => {
    // Por ahora no tenemos logout en el back (JWT es stateless), 
    // pero guardamos el endpoint por si acaso.
    return { success: true };
};

export const checkSessionRequest = async () => {
    // Usamos el nuevo endpoint /api/auth/me/
    const { data } = await apiAuth.get('auth/me/');
    return data;
};