// The recitation's files, and keeping them on the device so they play without internet.
import { AUDIO_CDN_BASE, TRANSLATION_IDS } from "@/lib/quran-config";
import type { TransLang } from "@/lib/islamic-content";
import SIZES from "@/lib/recitation-sizes.json";

/** Kept apart from the service worker's own cache, which is emptied on every release. */
const OFFLINE_CACHE = "quran-offline-v1";
const PARALLEL = 4;
const ANY = { ignoreVary: true };

/** Al-Fatihah has the Bismillah as its first verse, and At-Tawbah is begun without it. */
export const opensWithBismillah = (surah: number) => surah !== 1 && surah !== 9;

/** About how large one surah's recitation is, in kilobytes (scripts/measure-recitations.py). */
export const surahKilobytes = (reciterId: number, surah: number) =>
  (SIZES as Record<string, number[]>)[String(reciterId)]?.[surah - 1] ?? 0;

export function versesUrl(surah: number, lang: TransLang, page: number) {
  const params = new URLSearchParams({
    path: `verses/by_chapter/${surah}`,
    translations: String(TRANSLATION_IDS[lang] || TRANSLATION_IDS.en),
    fields: "text_uthmani",
    per_page: "20",
    page: String(page),
  });
  return `/api/quran?${params}`;
}

const listPrefix = (reciterId: number) => `/api/quran?path=recitations/${reciterId}/`;
const listUrl = (reciterId: number, surah: number) => `${listPrefix(reciterId)}by_chapter/${surah}&per_page=300`;
const markPath = (reciterId: number) => `/offline-surah/${reciterId}/`;

const supported = () => typeof window !== "undefined" && "caches" in window;
const open = () => caches.open(OFFLINE_CACHE);
const kept = async (url: string) => (supported() ? (await open()).match(url, ANY) : undefined);

function fileMap(data: { audio_files: { verse_key: string; url: string }[] }) {
  return new Map(
    data.audio_files.map((file) => [
      Number(file.verse_key.split(":")[1]),
      file.url.startsWith("http") ? file.url : `${AUDIO_CDN_BASE}${file.url.replace(/^\/+/, "")}`,
    ])
  );
}

const recitations = new Map<string, Promise<Map<number, string>>>();

/** Every verse's recitation address for one reciter and surah, asked for once. */
export function recitationUrls(reciterId: number, surah: number) {
  const key = `${reciterId}-${surah}`;
  let urls = recitations.get(key);
  if (!urls) {
    urls = (async () => {
      const res = (await kept(listUrl(reciterId, surah)).catch(() => undefined)) ?? (await fetch(listUrl(reciterId, surah)));
      return fileMap(await res.json());
    })();
    urls.catch(() => recitations.delete(key));
    recitations.set(key, urls);
  }
  return urls;
}

export const isKept = async (url: string) => Boolean(await kept(url).catch(() => undefined));

/** What the audio element is given: the saved copy as a blob address (the caller revokes it), else the address itself. */
export async function playableUrl(url: string) {
  const saved = await kept(url).catch(() => undefined);
  return saved ? URL.createObjectURL(await saved.blob()) : url;
}

const pathOf = (request: Request) => {
  const url = new URL(request.url);
  return url.pathname + url.search;
};
const savedPaths = async () => new Set((await (await open()).keys()).map(pathOf));

/** One reciter on this device: the surahs that play and read offline in this language, and whether
 *  anything at all is taking up room. */
export async function offlineContents(reciterId: number, lang: TransLang) {
  const paths = await savedPaths();
  const kept = new Set<number>();
  for (let surah = 1; surah <= 114; surah++) {
    if (paths.has(markPath(reciterId) + surah) && paths.has(versesUrl(surah, lang, 1))) kept.add(surah);
  }
  const stored = [...paths].some((path) => path.startsWith(listPrefix(reciterId)) || path.startsWith(markPath(reciterId)));
  return { kept, stored };
}

// The running download lives outside the pages, so it goes on while the reader moves around.
export interface OfflineState {
  job: { reciterId: number; surah: number; count: number; done: number; bytes: number; total: number } | null;
  failed: "network" | "space" | null;
  /** Goes up whenever what is saved has changed. */
  revision: number;
}

let state: OfflineState = { job: null, failed: null, revision: 0 };
const listeners = new Set<() => void>();
function publish(next: Partial<OfflineState>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}
export const offlineState = () => state;
export function subscribeOffline(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

let running: AbortController | null = null;

// Always from the server: the service worker leaves these requests alone, so nothing old is saved.
const ATTEMPTS = 5;

/** Waits, and then for the internet if it has gone. Gives up only when the download is stopped. */
function backOnline(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const done = () => {
      window.removeEventListener("online", done);
      signal.removeEventListener("abort", stop);
      resolve();
    };
    const stop = () => {
      clearTimeout(timer);
      window.removeEventListener("online", done);
      reject(signal.reason);
    };
    const timer = setTimeout(() => (navigator.onLine ? done() : window.addEventListener("online", done)), ms);
    signal.addEventListener("abort", stop, { once: true });
  });
}

// Always from the server: the service worker leaves these requests alone, so nothing old is saved.
// The whole body is read here, so a connection that drops half way through is tried again too.
async function get(url: string, signal: AbortSignal) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { signal, cache: "no-store" });
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      const body = await res.blob();
      const headers = new Headers(res.headers);
      headers.set("content-length", String(body.size));
      return new Response(body, { status: res.status, headers });
    } catch (error) {
      if (signal.aborted || attempt >= ATTEMPTS) throw error;
      await backOnline(1000 * 2 ** attempt, signal);
    }
  }
}

// The app's own files, without which a saved surah cannot be opened offline.
const ASSET = /(?:\/_next\/)?static\/(?:chunks|css|media)\/[^"'\\\s)]+/g;

async function keepAssets(cache: Cache, urls: string[], signal: AbortSignal) {
  await Promise.all(
    [...new Set(urls)].map(async (url) => {
      if (await cache.match(url, ANY)) return;
      const res = await fetch(url, { signal });
      if (res.ok) await cache.put(url, res);
    })
  );
}

async function keepPage(cache: Cache, path: string, signal: AbortSignal) {
  const res = await get(path, signal);
  const html = await res.clone().text();
  await cache.put(path, res);
  await keepAssets(cache, (html.match(ASSET) ?? []).map((file) => (file.startsWith("/_next/") ? file : `/_next/${file}`)), signal);
}

/** What this visit has already loaded, the player and the fonts among it. */
function loadedAssets() {
  const urls = [
    ...performance.getEntriesByType("resource").map((entry) => entry.name),
    ...Array.from(document.querySelectorAll<HTMLScriptElement>("script[src]"), (el) => el.src),
    ...Array.from(document.querySelectorAll<HTMLLinkElement>("link[href]"), (el) => el.href),
  ];
  return urls.filter((url) => url.startsWith(`${location.origin}/_next/static/`));
}

async function keepSurah(cache: Cache, reciterId: number, surah: number, lang: TransLang, signal: AbortSignal, onBytes: (bytes: number) => void) {
  const list = await get(listUrl(reciterId, surah), signal);
  const files = [...fileMap(await list.clone().json()).values()];
  // Kept before the files, so that a half-saved surah can still be found and deleted.
  await cache.put(listUrl(reciterId, surah), list);
  if (opensWithBismillah(surah)) {
    const fatiha = await get(listUrl(reciterId, 1), signal);
    const opening = fileMap(await fatiha.clone().json()).get(1);
    await cache.put(listUrl(reciterId, 1), fatiha);
    if (opening) files.unshift(opening);
  }

  let next = 0;
  const worker = async () => {
    while (next < files.length) {
      const url = files[next++];
      const saved = await cache.match(url, ANY);
      const res = saved ?? (await get(url, signal));
      const bytes = Number(res.headers.get("content-length")) || 0;
      if (!saved) await cache.put(url, res);
      onBytes(bytes);
    }
  };
  await Promise.all(Array.from({ length: PARALLEL }, worker));

  // The words, and the page that shows them.
  for (let page = 1, pages = 1; page <= pages; page++) {
    const res = await get(versesUrl(surah, lang, page), signal);
    pages = (await res.clone().json()).pagination.total_pages;
    await cache.put(versesUrl(surah, lang, page), res);
  }
  await keepPage(cache, `/quran/${surah}`, signal);

  // Written last: a surah counts as saved only when everything else is in.
  await cache.put(markPath(reciterId) + surah, new Response(""));
}

/** Saves the surahs not saved yet, one after another. */
export async function keepSurahs(reciterId: number, surahs: number[], lang: TransLang) {
  if (state.job || !supported()) return;
  const controller = (running = new AbortController());
  const { signal } = controller;
  publish({ failed: null, job: { reciterId, surah: surahs[0], count: surahs.length, done: 0, bytes: 0, total: 0 } });
  const progress = (change: Partial<NonNullable<OfflineState["job"]>>) => state.job && publish({ job: { ...state.job, ...change } });
  // A screen that stays on is what keeps a phone downloading. The lock is lost whenever the reader
  // looks elsewhere, so it is taken again on return.
  let awake: WakeLockSentinel | null | undefined;
  const stayAwake = async () => {
    if (!document.hidden) awake = await navigator.wakeLock?.request("screen").catch(() => null);
  };
  document.addEventListener("visibilitychange", stayAwake);
  await stayAwake();
  try {
    const { kept: already } = await offlineContents(reciterId, lang);
    const wanted = surahs.filter((surah) => !already.has(surah));
    if (!wanted.length) return;
    const total = wanted.reduce((sum, surah) => sum + surahKilobytes(reciterId, surah) * 1000, 0);
    progress({ surah: wanted[0], count: wanted.length, total });

    const { quota, usage } = (await navigator.storage?.estimate?.()) ?? {};
    if (quota !== undefined && usage !== undefined && quota - usage < total) return publish({ failed: "space" });
    void navigator.storage?.persist?.();

    const cache = await open();
    await import("@/components/quran/surah-audio-player");
    await keepPage(cache, "/", signal);
    await keepPage(cache, "/quran", signal);
    await keepAssets(cache, loadedAssets(), signal);

    for (const [index, surah] of wanted.entries()) {
      progress({ surah, done: index });
      await keepSurah(cache, reciterId, surah, lang, signal, (bytes) => progress({ bytes: (state.job?.bytes ?? 0) + bytes }));
      publish({ revision: state.revision + 1 });
    }
  } catch (error) {
    if (!signal.aborted) publish({ failed: (error as Error).name === "QuotaExceededError" ? "space" : "network" });
    controller.abort();
  } finally {
    document.removeEventListener("visibilitychange", stayAwake);
    void awake?.release().catch(() => {});
    running = null;
    publish({ job: null, revision: state.revision + 1 });
  }
}

export const stopKeeping = () => running?.abort();

export async function removeSurah(reciterId: number, surah: number) {
  const cache = await open();
  await cache.delete(markPath(reciterId) + surah);
  // The other surahs still need the Bismillah, which is the first verse of Al-Fatihah.
  const others = [...(await savedPaths())].some((path) => path.startsWith(markPath(reciterId)));
  const list = await cache.match(listUrl(reciterId, surah), ANY);
  if (list) {
    for (const [verse, url] of fileMap(await list.json())) {
      if (!(others && surah === 1 && verse === 1)) await cache.delete(url, ANY);
    }
    if (!(others && surah === 1)) await cache.delete(listUrl(reciterId, surah), ANY);
  }
  publish({ revision: state.revision + 1 });
}

/** Everything of one reciter, half-saved surahs too. The other reciters' downloads stay. */
export async function removeReciter(reciterId: number) {
  const cache = await open();
  for (const request of await cache.keys()) {
    const path = pathOf(request);
    if (path.startsWith(listPrefix(reciterId))) {
      const list = await cache.match(request, ANY);
      if (list) await Promise.all([...fileMap(await list.json()).values()].map((url) => cache.delete(url, ANY)));
      await cache.delete(request, ANY);
    } else if (path.startsWith(markPath(reciterId))) await cache.delete(request);
  }
  // With no reciter left, the saved words and pages go too.
  const rest = [...(await savedPaths())];
  if (!rest.some((path) => path.startsWith("/offline-surah/") || path.includes("path=recitations/"))) await caches.delete(OFFLINE_CACHE);
  publish({ failed: null, revision: state.revision + 1 });
}
