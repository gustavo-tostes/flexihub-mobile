import { authFetch } from '@/services/api';

export type MobileListOwner = {
  id: number;
  username: string;
  name: string;
  email: string;
};

export type MobileListPreviewItem = {
  id: number;
  media_id: string;
  source: string;
  media_type: string;
  title: string;
  image: string;
  season_number?: number | null;
};

export type MobileCustomList = {
  id: number;
  name: string;
  description: string;
  image: string;
  item_count: number;
  last_added_at: string | null;
  owner: MobileListOwner;
  is_owner: boolean;
  can_edit: boolean;
  can_delete: boolean;
  collaborators: MobileListOwner[];
  preview_items: MobileListPreviewItem[];
};

export type MobileListsResponse = {
  count: number;
  results: MobileCustomList[];
};

export async function getMobileLists() {
  return authFetch<MobileListsResponse>('/api/lists/');
}
