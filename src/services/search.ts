import type { HomeMediaItem } from '@/services/home';
import { authFetch } from '@/services/api';

export type SearchMediaType =
  | 'tv'
  | 'movie'
  | 'anime'
  | 'manga'
  | 'game'
  | 'book'
  | 'comic'
  | 'boardgame';

export type MobileSearchResult = {
  media_id: string | number;
  source: string;
  media_type: SearchMediaType | string;
  title: string;
  image?: string;
};

export type MobileSearchPayload = {
  page: number;
  total_results: number;
  total_pages: number;
  results: MobileSearchResult[];
};

export type MobileSearchResponse = {
  query: string;
  media_type: SearchMediaType;
  source: string | null;
  page: number;
  results: MobileSearchPayload;
};

export type AddMediaResponse = {
  created: boolean;
  already_exists: boolean;
  media: HomeMediaItem;
};

export async function searchMedia(
  query: string,
  mediaType: SearchMediaType = 'tv',
  page = 1,
) {
  const params = new URLSearchParams({
    q: query,
    type: mediaType,
    page: String(page),
  });

  const data = await authFetch<MobileSearchResponse>(`/api/search/?${params.toString()}`);

  return data;
}

export async function addMediaToLibrary(item: MobileSearchResult) {
  const data = await authFetch<AddMediaResponse>('/api/media/add/', {
    method: 'POST',
    body: JSON.stringify({
      media_id: String(item.media_id),
      source: item.source,
      media_type: item.media_type,
      title: item.title,
      image: item.image || '',
    }),
  });

  return data;
}
