import type { Metadata } from 'next';
import FreeVideosGrid from './FreeVideosGrid';
import { fetchBackend } from '@/lib/backend-fetch';
import { SITE_URL } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Free JEE is EASY Videos — Watch All Lectures',
  description:
    'Watch every lecture from the free JEE is EASY YouTube series by PK Singh — Units & Dimensions, Motion in 1D, Rotational Dynamics, Nuclear Physics, Wave Optics, Electromagnetic Waves and Gravitation. Free for everyone.',
  alternates: {
    canonical: `${SITE_URL}/free-videos`,
  },
  openGraph: {
    title: 'Free JEE is EASY Videos | PK Singh',
    description: 'Watch all the free JEE is EASY lectures, one click each.',
    url: `${SITE_URL}/free-videos`,
  },
};

export const revalidate = 300;

const FREE_SERIES_TITLE = 'JEE is EASY — Free YouTube Series';

interface ServerVideo {
  lessonId: string;
  title: string;
  isFree: boolean;
  sortOrder: number;
  videoId: string | null;
  url: string | null;
  thumbnail: string | null;
}

/**
 * Resolve the free series course id and its videos on the server so the grid
 * is present in the initial HTML (crawlable, no-JS friendly). Falls back to an
 * empty list — the client component still fetches live data on hydration.
 */
async function getServerVideos(): Promise<{ courseId: string; videos: ServerVideo[] }> {
  try {
    const coursesRes = await fetchBackend('/courses?limit=100', { next: { revalidate: 300 } });
    if (!coursesRes.ok) return { courseId: '', videos: [] };
    const coursesData = await coursesRes.json();
    const courses = coursesData.courses || coursesData;
    const course = Array.isArray(courses)
      ? courses.find((c: { title: string }) => c.title === FREE_SERIES_TITLE)
      : undefined;
    if (!course) return { courseId: '', videos: [] };

    const videosRes = await fetchBackend(`/courses/${course.id}/videos`, {
      next: { revalidate: 300 },
    });
    if (!videosRes.ok) return { courseId: course.id, videos: [] };
    const videosData = await videosRes.json();
    const videos: ServerVideo[] = (videosData.videos || []).map(
      (v: Omit<ServerVideo, 'thumbnail'>) => ({
        ...v,
        thumbnail: v.videoId
          ? `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`
          : null,
      })
    );
    return { courseId: course.id, videos };
  } catch {
    return { courseId: '', videos: [] };
  }
}

export default async function FreeVideosPage() {
  const { courseId, videos } = await getServerVideos();

  return <FreeVideosGrid initialCourseId={courseId} initialVideos={videos} />;
}
