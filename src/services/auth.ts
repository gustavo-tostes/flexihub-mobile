import * as SecureStore from 'expo-secure-store';

import { API_BASE_URL, API_ENDPOINTS } from '@/config/api';

export type LoginPayload = {
  username: string;
  password: string;
};

export type LoginResponse = {
  token?: string;
  access?: string;
  refresh?: string;
  user?: {
    id?: number;
    username?: string;
    email?: string;
    name?: string;
  };
};

const ACCESS_TOKEN_KEY = 'flexihub_access_token';
const REFRESH_TOKEN_KEY = 'flexihub_refresh_token';

export async function saveAuthTokens(data: LoginResponse) {
  const accessToken = data.access || data.token;
  const refreshToken = data.refresh;

  if (accessToken) {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken);
  }

  if (refreshToken) {
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
  }
}

export async function getAccessToken() {
  return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
}

export async function logout() {
  await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
}

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.login}`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const contentType = response.headers.get('content-type');
  const isJson = contentType?.includes('application/json');

  if (!response.ok) {
    let message = 'Não foi possível entrar. Verifique seus dados e tente novamente.';

    if (isJson) {
      const errorData = await response.json();
      message =
        errorData.detail ||
        errorData.message ||
        errorData.error ||
        message;
    }

    throw new Error(message);
  }

  if (!isJson) {
    throw new Error('O servidor não retornou uma resposta JSON válida.');
  }

  const data = await response.json();

  await saveAuthTokens(data);

  return data;
}
