// Copies each logo and photo from Strapi into the built site at /media/<file name>.
// Runs only at build time. Visitors never reach Strapi.
import { loadSite, mediaFiles, token } from '../../lib/strapi.js';

export async function getStaticPaths() {
  await loadSite();
  return [...mediaFiles.keys()].map((file) => ({ params: { file } }));
}

export async function GET({ params }) {
  const source = mediaFiles.get(params.file);
  const res = await fetch(source, { headers: { Authorization: `Bearer ${token()}` } });
  if (!res.ok) throw new Error(`Couldn't copy image ${params.file}: ${res.status}`);
  return new Response(await res.arrayBuffer(), { headers: { 'Content-Type': res.headers.get('content-type') ?? 'application/octet-stream' } });
}
