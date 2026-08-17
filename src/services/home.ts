import { API_BASE_URL, API_ENDPOINTS } from '@/config/api';
import { authFetch } from '@/services/api';

export type HomeMediaItem = {
  id: number;
  media_id: string;
  source: string;
  media_type: string;
  media_type_label: string;
  title: string;
  image: string;
  season_number: number | null;
  episode_number: number | null;
  status: string;
  status_label: string;
  score: number | null;
  progress: number | null;
  formatted_progress: string;
  max_progress: number | null;
  progress_percent: number | null;
  start_date: string | null;
  end_date: string | null;
  progressed_at: string | null;
  last_watched: string;
  next_episode_number: number | null;
  next_episode_title: string;
  next_event: {
    id: number;
    title: string;
    content_number: number | null;
    readable_content_number: string;
    datetime: string | null;
  } | null;
};

export type HomeMediaTypeSection = {
  media_type: string;
  media_type_label: string;
  total: number;
  items: HomeMediaItem[];
};

export type HomeSection = {
  status: string;
  status_label: string;
  count: number;
  media_types: HomeMediaTypeSection[];
};

export type HomeNextUpResponse = {
  sort: string;
  limit: number;
  sections: HomeSection[];
};

export type MediaProgressOperation = 'increase' | 'decrease';

export function resolveImageUrl(image?: string | null) {
  if (!image) {
    return '';
  }

  if (image.startsWith('http://') || image.startsWith('https://')) {
    return image;
  }

  if (image.startsWith('/')) {
    return `${API_BASE_URL}${image}`;
  }

  return image;
}


function normalizeStatusLabel(status?: string | null, label?: string | null) {
  if (status === 'planning' || label === 'Em breve') {
    return 'Em breve';
  }

  return label ?? '';
}

function normalizeHomeNextUpData(data: HomeNextUpResponse): HomeNextUpResponse {
  return {
    ...data,
    sections: data.sections.map((section) => ({
      ...section,
      status_label: normalizeStatusLabel(section.status, section.status_label),
      media_types: section.media_types.map((mediaTypeSection) => ({
        ...mediaTypeSection,
        items: mediaTypeSection.items.map((item) => ({
          ...item,
          status_label: normalizeStatusLabel(item.status, item.status_label),
        })),
      })),
    })),
  };
}

export async function getHomeNextUp(limit = 8) {
  const data = await authFetch<HomeNextUpResponse>(`${API_ENDPOINTS.homeNextUp}?limit=${limit}`);

  return normalizeHomeNextUpData(data);
}

export async function updateMediaProgress(
  mediaType: string,
  id: number,
  operation: MediaProgressOperation = 'increase',
) {
  const data = await authFetch<{ media: HomeMediaItem }>(
    `/api/media/${mediaType}/${id}/progress/`,
    {
      method: 'POST',
      body: JSON.stringify({ operation }),
    },
  );

  return data.media;
}


export type MediaDetailResponse = {
  media: HomeMediaItem;
};

export async function getMediaDetail(mediaType: string, id: number) {
  const data = await authFetch<MediaDetailResponse>(`/api/media/${mediaType}/${id}/`);

  return data.media;
}
