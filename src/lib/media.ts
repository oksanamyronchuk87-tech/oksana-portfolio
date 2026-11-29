// Helpers for project video: picking the right source, building light
// Cloudinary preview loops / poster frames, and making sure every browser
// gets a format it can play (MP4 / H.264).
import fs from 'node:fs';
import path from 'node:path';
import type { CollectionEntry } from 'astro:content';

type Project = CollectionEntry<'projects'>;

type VideoEntry = {
  sourceType: 'upload' | 'external';
  file?: string;
  externalUrl?: string;
  poster?: string;
};

// ---------- Cloudinary URL handling ----------

const CLOUDINARY = /^(https?:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\/)(.+)$/;
const TRANSFORM_PART = /^[a-z]{1,3}_[^/]+$/;

interface CloudinaryParts {
  base: string;
  transforms: string[];
  version: string;
  id: string;
}

function parseCloudinary(url: string): CloudinaryParts | null {
  const m = url.match(CLOUDINARY);
  if (!m) return null;
  const segs = m[2].split('?')[0].split('/');
  // Leading segments like "f_mp4,vc_h265" or "q_auto" are transformations.
  let i = 0;
  while (i < segs.length - 1 && segs[i].split(',').every((p) => TRANSFORM_PART.test(p))) i++;
  const transforms = segs.slice(0, i);
  let rest = segs.slice(i);
  let version = '';
  if (rest.length > 1 && /^v\d+$/.test(rest[0])) {
    version = rest[0];
    rest = rest.slice(1);
  }
  const id = rest.join('/').replace(/\.[a-z0-9]{2,5}$/i, '');
  return { base: m[1], transforms, version, id };
}

function buildCloudinary(p: CloudinaryParts, transforms: string[], ext: string): string {
  return p.base + [...transforms, p.version, `${p.id}.${ext}`].filter(Boolean).join('/');
}

export function isCloudinary(src?: string): boolean {
  return !!src && CLOUDINARY.test(src);
}

// ---------- Sources ----------

export function projectVideos(project: Project): VideoEntry[] {
  const { videos, video } = project.data;
  const list = videos?.length ? videos : video ? [video] : [];
  return list.filter((v) => !!videoSource(v));
}

export function videoSource(v?: VideoEntry): string | undefined {
  if (!v) return undefined;
  const src = v.sourceType === 'upload' ? v.file : v.externalUrl;
  return src?.trim() || undefined;
}

// Full-length video for the project page and the lightbox. Cloudinary links
// are always delivered as MP4 (H.264): .mov and H.265 links don't play in
// every browser. Other transformations (e.g. q_auto) are kept.
export function playableUrl(src: string): string {
  const p = parseCloudinary(src);
  if (!p) return safe(src);
  const kept = p.transforms
    .map((seg) => seg.split(',').filter((part) => !/^(f|vc)_/.test(part)).join(','))
    .filter(Boolean);
  return buildCloudinary(p, kept, 'mp4');
}

interface PreviewOptions {
  start?: number;
  duration?: number;
  width?: number;
  audio?: boolean;
}

const round = (n: number) => Math.round(n * 10) / 10;
const safe = (s: string) => s.replace(/ /g, '%20');

// Short, light, silent loop for cards and hover previews. For uploaded
// files, a pre-made loop in /uploads/previews/<name>.mp4 is used when it
// exists; otherwise the original file plays.
export function previewUrl(src: string, opts: PreviewOptions = {}): string {
  const { start = 0, duration = 6, width = 640, audio = false } = opts;
  const p = parseCloudinary(src);
  if (p) {
    const t = [`so_${round(Math.max(0, start))}`, `du_${round(duration)}`, `w_${width}`, 'q_auto'];
    if (!audio) t.push('ac_none');
    return buildCloudinary(p, [t.join(',')], 'mp4');
  }
  if (src.startsWith('/uploads/')) {
    const name = path.basename(src).replace(/\.[^.]+$/, '').trim();
    const candidate = `/uploads/previews/${name}.mp4`;
    if (fs.existsSync(path.join(process.cwd(), 'public', candidate))) return safe(candidate);
  }
  return safe(src);
}

// Still frame from a Cloudinary video (used as a poster), or undefined.
export function posterUrl(src: string, at = 1, width = 900): string | undefined {
  const p = parseCloudinary(src);
  if (!p) return undefined;
  return buildCloudinary(p, [`so_${round(at)},w_${width},q_auto`], 'jpg');
}

// ---------- Per-project shortcuts ----------

export interface CardVideo {
  preview: string;
  full: string;
  poster?: string;
}

export function projectCardVideo(project: Project, width = 640): CardVideo | null {
  const v = projectVideos(project)[0];
  const src = videoSource(v);
  if (!src) return null;
  const start = project.data.previewStart ?? 0;
  return {
    preview: previewUrl(src, { start, width }),
    full: playableUrl(src),
    poster: v?.poster || posterUrl(src, start + 0.5),
  };
}

// Projects live in files like "stanley-—-through-the-ages.md". The CMS
// stores that file name; Astro's slug strips some characters. Accept both.
export function findProject(projects: Project[], ref?: string): Project | undefined {
  if (!ref) return undefined;
  const key = ref.trim().replace(/\.md$/, '');
  return projects.find((p) => p.id.replace(/\.md$/, '') === key || p.slug === key);
}
