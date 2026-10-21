import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { Zap } from 'lucide-react';
import PublicPageShell from '@/components/common/PublicPageShell';

export const metadata: Metadata = {
  title: 'About PK Singh — IIT + IIM Alumnus, Author & Exam Mentor',
  description:
    'Meet PK Singh — IIT + IIM alumnus, bestselling author, and mentor for JEE, NEET, SAT and more. 23+ years of experience, 6+ years of mentorship.',
  alternates: {
    canonical: '/about',
  },
};

export default function AboutPage() {
  return (
    <PublicPageShell>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid gap-10 lg:grid-cols-[1.65fr_0.95fr] items-start">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm">
              <Zap className="w-4 h-4 text-blue-500" /> IIT • IIM • Bestselling Author
            </div>
            <div className="space-y-6">
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
                Meet PK Singh — mentor for premium exam preparation.
              </h1>
              <p className="text-slate-600 text-lg leading-8 max-w-3xl">
                With 23+ years of industry leadership and 6+ years of mentorship, PK Singh blends academic rigor and
                real-world strategy into courses that build confidence, speed and dependable rank performance.
              </p>
            </div>

            {/* Concrete, verifiable credentials — sourced from the Mentor's Journey timeline */}
            <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-sm uppercase tracking-[0.28em] text-slate-500 font-semibold mb-4">
                Credentials at a glance
              </h2>
              <ul className="space-y-3 text-slate-700">
                <li className="flex gap-3">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                  <span><strong className="text-slate-900">IIT-JEE 1993</strong> — All India Rank 1386</span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                  <span><strong className="text-slate-900">B.Tech, IIT (BHU) Varanasi</strong> — 1997</span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                  <span><strong className="text-slate-900">MBA, IIM Calcutta</strong> — 2008</span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                  <span>Industry roles at <strong className="text-slate-900">BHEL, PwC, Abengoa, Black &amp; Veatch</strong></span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                  <span>Taught at <strong className="text-slate-900">NMIMS</strong> and other leading universities</span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                  <span><strong className="text-slate-900">Bestselling author</strong> of exam-prep books for UK &amp; USA audiences</span>
                </li>
              </ul>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { label: '23+ years', value: 'Industry & coaching leadership' },
                { label: '6+ years', value: 'Classroom and 1:1 mentorship' },
                { label: 'Bestselling', value: 'Books for UK & USA audiences' },
                { label: 'Global', value: 'Institutional consulting and workshops' },
              ].map((item) => (
                <div key={item.label} className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="text-sm uppercase tracking-[0.28em] text-slate-500 font-semibold mb-2">{item.label}</p>
                  <p className="text-slate-800 leading-7">{item.value}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-4">
              <Link
                href="/courses"
                className="inline-flex items-center justify-center gap-2 rounded-3xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:from-blue-500 hover:to-violet-500"
              >
                Explore Courses
              </Link>
              <Link
                href="/mentor-journey"
                className="inline-flex items-center justify-center gap-2 rounded-3xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50"
              >
                See Mentor Journey
              </Link>
            </div>
          </div>

          <aside className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-md">
            <div className="mb-6 overflow-hidden rounded-[1.75rem] border border-slate-200 bg-slate-50">
              <Image src="/images/pk-singh-photo.jpg" alt="PK Singh" width={420} height={420} className="h-full w-full object-cover" />
            </div>
            <div className="space-y-4 text-center">
              <p className="text-2xl font-semibold text-slate-900">PK Singh</p>
              <p className="text-sm uppercase tracking-[0.28em] text-slate-500">IIT • IIM • Author</p>
            </div>
          </aside>
        </div>
      </div>
    </PublicPageShell>
  );
}
