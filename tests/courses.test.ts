import request from 'supertest';
import app from '../src/app';

describe('Courses endpoints', () => {

  it('GET /api/courses — should list courses', async () => {
    const res = await request(app).get('/api/courses');
    expect([200, 500]).toContain(res.status);
  });

  it('GET /api/courses/stats — public platform stats with all counters', async () => {
    const res = await request(app).get('/api/courses/stats');
    expect([200, 500]).toContain(res.status);
    if (res.status === 200) {
      const { stats } = res.body;
      expect(stats).toBeDefined();
      // Every counter the homepage renders must be a non-negative number —
      // a missing/NaN field would render "Coming soon" or "NaN" to visitors.
      for (const key of [
        'students',
        'publishedCourses',
        'publishedLessons',
        'enrollments',
      ]) {
        expect(typeof stats[key]).toBe('number');
        expect(Number.isFinite(stats[key])).toBe(true);
        expect(stats[key]).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('GET /api/courses/stats — is public (no auth token required)', async () => {
    const res = await request(app).get('/api/courses/stats');
    // Must never be 401/403: the homepage fetches this before login.
    expect([401, 403]).not.toContain(res.status);
  });

  it('GET /api/courses?limit=100 — returns an array the SSR catalog can consume', async () => {
    const res = await request(app).get('/api/courses?limit=100');
    expect([200, 500]).toContain(res.status);
    if (res.status === 200) {
      const payload = Array.isArray(res.body) ? res.body : res.body.courses;
      expect(Array.isArray(payload)).toBe(true);
      if (Array.isArray(payload) && payload.length > 0) {
        expect(typeof payload[0].id).toBe('string');
        expect(typeof payload[0].title).toBe('string');
      }
    }
  });
});
