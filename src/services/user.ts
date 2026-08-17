import { API_ENDPOINTS } from '@/config/api';
import { authFetch } from '@/services/api';

export type UserProfile = {
  id: number;
  username: string;
  email: string;
  name: string;
  is_staff?: boolean;
  is_superuser?: boolean;
  date_joined?: string | null;
  last_login?: string | null;
};

export type MeResponse = {
  user: UserProfile;
};

export async function getMe() {
  const data = await authFetch<MeResponse>(API_ENDPOINTS.me);

  return data.user;
}
