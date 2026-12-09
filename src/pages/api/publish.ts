import type { APIRoute } from 'astro';
import keystaticConfig from '../../../keystatic.config';

// "Publish website" button in the Keystatic admin (src/keystatic/admin.astro).
// Saving in Keystatic commits to main, but vercel.json turns off automatic deploys of
// main, so edits only go live when someone presses Publish, which calls the Vercel
// Deploy Hook below.
//
// Environment variables (Vercel project settings, set before the build):
//   VERCEL_DEPLOY_HOOK_URL  required: the Deploy Hook for main (secret)
//   VERCEL_TOKEN            optional: lets the button show build progress and failures
//   VERCEL_PROJECT_ID       optional, with VERCEL_TOKEN
//   VERCEL_TEAM_ID          optional, only if the project belongs to a Vercel team

export const prerender = false;

const env = (name: string): string | undefined =>
  (import.meta.env[name] as string | undefined) ?? process.env[name];

// The Keystatic Cloud team that may publish, from cloud.project ("team/project").
const CLOUD_TEAM = keystaticConfig.cloud?.project.split('/')[0];

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

// Only people signed into this site's Keystatic Cloud team may publish. The admin sends
// the Keystatic Cloud access token it keeps in the browser; Keystatic Cloud tells us whose
// token it is. This uses the same endpoint the Keystatic admin calls (/v1/info), which is
// not a documented public API.
async function isTeamMember(request: Request): Promise<boolean> {
  const token = request.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
  if (!token || !CLOUD_TEAM) return false;
  try {
    const res = await fetch('https://api.keystatic.cloud/v1/info', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return false;
    const info = (await res.json()) as { team?: { slug?: string } };
    return info.team?.slug === CLOUD_TEAM;
  } catch {
    return false;
  }
}

// Start a production deploy of the latest main.
export const POST: APIRoute = async ({ request }) => {
  if (!(await isTeamMember(request))) return json({ error: 'unauthorized' }, 401);

  const hook = env('VERCEL_DEPLOY_HOOK_URL');
  if (!hook) return json({ error: 'not_configured' }, 500);

  const res = await fetch(hook, { method: 'POST' });
  if (!res.ok) return json({ error: 'hook_failed', status: res.status }, 502);
  return json({ ok: true, startedAt: Date.now(), canTrack: Boolean(env('VERCEL_TOKEN') && env('VERCEL_PROJECT_ID')) });
};

// State of the newest production deploy created since `since` (ms), for the progress
// message. Returns state "unknown" when VERCEL_TOKEN or VERCEL_PROJECT_ID is not set.
export const GET: APIRoute = async ({ request, url }) => {
  if (!(await isTeamMember(request))) return json({ error: 'unauthorized' }, 401);

  const token = env('VERCEL_TOKEN');
  const projectId = env('VERCEL_PROJECT_ID');
  if (!token || !projectId) return json({ state: 'unknown' });

  const params = new URLSearchParams({ projectId, target: 'production', limit: '1' });
  const since = Number(url.searchParams.get('since'));
  if (since) params.set('since', String(since - 60_000)); // allow for clock differences
  const teamId = env('VERCEL_TEAM_ID');
  if (teamId) params.set('teamId', teamId);

  const res = await fetch(`https://api.vercel.com/v6/deployments?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return json({ state: 'unknown' });
  const data = (await res.json()) as { deployments?: { state?: string }[] };
  // QUEUED, INITIALIZING, BUILDING, READY, ERROR or CANCELED; none yet while the hook queues it.
  return json({ state: data.deployments?.[0]?.state ?? 'QUEUED' });
};
