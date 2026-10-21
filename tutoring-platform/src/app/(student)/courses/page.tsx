import type { Metadata } from 'next';
import CoursesCatalog from './CoursesCatalog';
import { fetchBackend } from '@/lib/backend-fetch';
import type { CatalogCourse } from '@/data/courseData';
import { CourseJsonLd } from '@/components/seo/JsonLd';
import { SITE_URL } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Free JEE, NEET & Competitive Exam Courses',
  description:
    'Browse free courses for JEE Main & Advanced, NEET, SAT, CAT and GMAT. Learn Physics, Chemistry and Math from IIT + IIM alumnus PK Singh.',
  alternates: {
    canonical: `${SITE_URL}/courses`,
  },
  openGraph: {
    title: 'Free JEE, NEET & Competitive Exam Courses | PK Singh',
    description: 'Browse free courses taught by IIT + IIM alumnus PK Singh.',
    url: `${SITE_URL}/courses`,
  },
};

// Revalidate the course list every 60s so the catalog is served from cache
// (ISR-style) instead of hitting the backend on every request, while still
// picking up newly published courses quickly.
export const revalidate = 60;

async function getServerCourses(): Promise<CatalogCourse[]> {
  try {
    const res = await fetchBackend('/courses?limit=100', {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    const courses = data.courses || data;
    return Array.isArray(courses) ? courses : [];
  } catch {
    return [];
  }
}

export default async function CoursesPage() {
  const initialCourses = await getServerCourses();

  // No Suspense/useSearchParams here on purpose: the catalog must be part of
  // the statically prerendered HTML (crawlers + no-JS), not a client bailout.
  return (
    <>
      {initialCourses.length > 0 && (
        <CourseJsonLdList courses={initialCourses} />
      )}
      <CoursesCatalog initialCourses={initialCourses} />
    </>
  );
}

function CourseJsonLdList({ courses }: { courses: CatalogCourse[] }) {
  return (
    <>
      {courses.slice(0, 20).map((course) => (
        <CourseJsonLd
          key={course.id}
          title={course.title}
          description={course.description}
          courseId={course.id}
          subject={course.subject}
          examTags={course.examTags || []}
        />
      ))}
    </>
  );
}
