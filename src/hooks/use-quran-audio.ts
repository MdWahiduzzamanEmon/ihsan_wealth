"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { DEFAULT_RECITER_ID, RECITERS, TRANSLATION_IDS, type Verse } from "@/lib/quran-config";
import { takeAudioFocus } from "@/lib/audio-focus";
import { speechUrl, splitForSpeech } from "@/lib/speech-text";
import type { TransLang } from "@/lib/islamic-content";

const AUDIO_CDN_BASE = "https://verses.quran.com/";
/** After this many verses in a row fail to play, the player stops and says so. */
const MAX_FAILURES = 3;
export const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5];

export type RepeatMode = "off" | "surah" | "verse";
export type PlayerStatus = "idle" | "loading" | "playing" | "paused";

const DEFAULT_SETTINGS = {
  reciterId: DEFAULT_RECITER_ID,
  translation: false,
  repeat: "off" as RepeatMode,
  rate: 1,
};

/** What the audio element is holding: a verse's recitation, or one piece of its translation. */
interface Track {
  verse: number;
  /** Empty for the recitation. */
  pieces: string[];
  piece: number;
}

const recitations = new Map<string, Promise<Map<number, string>>>();

/** Every verse's recitation address for one reciter and surah, asked for once. */
function recitationUrls(reciterId: number, surahId: number) {
  const key = `${reciterId}-${surahId}`;
  let urls = recitations.get(key);
  if (!urls) {
    urls = fetch(`/api/quran?path=recitations/${reciterId}/by_chapter/${surahId}&per_page=300`)
      .then((res) => res.json())
      .then((data: { audio_files: { verse_key: string; url: string }[] }) =>
        new Map(
          data.audio_files.map((file) => [
            Number(file.verse_key.split(":")[1]),
            file.url.startsWith("http") ? file.url : `${AUDIO_CDN_BASE}${file.url.replace(/^\/+/, "")}`,
          ])
        )
      );
    urls.catch(() => recitations.delete(key));
    recitations.set(key, urls);
  }
  return urls;
}

interface Options {
  surahId: number;
  totalVerses: number;
  /** Verses already on the page; the translation of any other is fetched when needed. */
  verses: Verse[];
  lang: TransLang;
  surahName: string;
}

export function useQuranAudio({ surahId, totalVerses, verses, lang, surahName }: Options) {
  const [settings, setSettings] = useLocalStorage("quran-player", DEFAULT_SETTINGS);
  const [verse, setVerse] = useState<number | null>(null);
  const [status, setStatusState] = useState<PlayerStatus>("idle");
  const [translating, setTranslating] = useState(false);
  const [failed, setFailed] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const trackRef = useRef<Track | null>(null);
  const statusRef = useRef<PlayerStatus>("idle");
  /** Each load has a number; an answer for an older one is dropped. */
  const request = useRef(0);
  const wantPlay = useRef(false);
  const failures = useRef(0);
  const latest = useRef({ settings, verses, lang, surahId, totalVerses });
  latest.current = { settings, verses, lang, surahId, totalVerses };

  const setStatus = useCallback((next: PlayerStatus) => {
    statusRef.current = next;
    setStatusState(next);
  }, []);

  const stop = useCallback(() => {
    request.current++;
    wantPlay.current = false;
    trackRef.current = null;
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    setStatus("idle");
    setVerse(null);
    setFailed(false);
    setTime(0);
    setDuration(0);
  }, [setStatus]);

  const load = useCallback(
    async (track: Track) => {
      const audio = audioRef.current;
      if (!audio) return;
      const id = ++request.current;
      trackRef.current = track;
      setStatus(wantPlay.current ? "loading" : "paused");
      setVerse(track.verse);
      setTranslating(track.pieces.length > 0);
      setFailed(false);
      setTime(0);
      setDuration(0);
      audio.pause();

      const { settings, lang, surahId, totalVerses } = latest.current;
      let url: string | undefined;
      if (track.pieces.length) {
        url = speechUrl(lang, track.pieces[track.piece]);
      } else {
        const urls = await recitationUrls(settings.reciterId, surahId).catch(() => null);
        url = urls?.get(track.verse);
        // Warm up the next verse so the gap between verses stays short.
        const next = urls?.get(track.verse + 1);
        if (next && track.verse < totalVerses) new Audio(next).preload = "auto";
      }
      if (id !== request.current) return;

      // A missing address fails the same way as one that will not play: through the error event.
      audio.src = url ?? "data:audio/mpeg;base64,";
      audio.defaultPlaybackRate = audio.playbackRate = settings.rate;
      if (!wantPlay.current) return;
      takeAudioFocus(audio);
      // Only a refusal to autoplay is handled here; a bad file raises the error event.
      audio.play().catch((err: Error) => {
        if (id === request.current && err.name === "NotAllowedError") {
          wantPlay.current = false;
          setStatus("paused");
        }
      });
    },
    [setStatus]
  );

  const loadVerse = useCallback((n: number) => load({ verse: n, pieces: [], piece: 0 }), [load]);

  /** What follows the track that just ended. */
  const advance = useCallback(async () => {
    const track = trackRef.current;
    if (!track) return;
    failures.current = 0;
    const { settings, verses, lang, surahId, totalVerses } = latest.current;

    if (track.pieces.length && track.piece + 1 < track.pieces.length) {
      return load({ ...track, piece: track.piece + 1 });
    }
    if (!track.pieces.length && settings.translation) {
      const id = request.current;
      let text = verses.find((v) => v.verse_number === track.verse)?.translations?.[0]?.text;
      if (!text) {
        text = await fetch(`/api/quran?path=verses/by_key/${surahId}:${track.verse}&translations=${TRANSLATION_IDS[lang]}`)
          .then((res) => res.json())
          .then((data) => data.verse?.translations?.[0]?.text as string | undefined)
          .catch(() => undefined);
        if (id !== request.current) return;
      }
      const pieces = text ? splitForSpeech([text]) : [];
      if (pieces.length) return load({ verse: track.verse, pieces, piece: 0 });
    }

    if (settings.repeat === "verse") return loadVerse(track.verse);
    if (track.verse < totalVerses) return loadVerse(track.verse + 1);
    if (settings.repeat === "surah") return loadVerse(1);
    stop();
  }, [load, loadVerse, stop]);

  const fail = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    failures.current++;
    const { totalVerses } = latest.current;
    if (failures.current < MAX_FAILURES && track.verse < totalVerses) return void loadVerse(track.verse + 1);
    wantPlay.current = false;
    setFailed(true);
    setStatus("paused");
  }, [loadVerse, setStatus]);

  // One audio element for both recitation and translation: they can never overlap, and a phone
  // that allowed it to start once lets it go on to the next track.
  useEffect(() => {
    const audio = new Audio();
    audio.preload = "auto";
    audioRef.current = audio;
    const on = {
      playing: () => {
        failures.current = 0;
        setStatus("playing");
      },
      // Paused from outside: a headset button, a phone call, another player on the page.
      pause: () => {
        if (statusRef.current !== "playing" || audio.ended || !audio.paused) return;
        wantPlay.current = false;
        setStatus("paused");
      },
      waiting: () => wantPlay.current && setStatus("loading"),
      timeupdate: () => setTime(audio.currentTime),
      durationchange: () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0),
      ended: () => void advance(),
      error: () => fail(),
    };
    for (const [event, handler] of Object.entries(on)) audio.addEventListener(event, handler);
    return () => {
      for (const [event, handler] of Object.entries(on)) audio.removeEventListener(event, handler);
      request.current++;
      audio.pause();
      audio.removeAttribute("src");
    };
  }, [advance, fail, setStatus]);

  const pause = useCallback(() => {
    wantPlay.current = false;
    audioRef.current?.pause();
    if (statusRef.current !== "idle") setStatus("paused");
  }, [setStatus]);

  const resume = useCallback(() => {
    const audio = audioRef.current;
    const track = trackRef.current;
    if (!audio || !track) return;
    wantPlay.current = true;
    if (!audio.getAttribute("src") || audio.error) {
      failures.current = 0;
      return void load(track);
    }
    takeAudioFocus(audio);
    setStatus("loading");
    audio.play().then(() => setStatus("playing")).catch(() => setStatus("paused"));
  }, [load, setStatus]);

  const toggle = useCallback(() => {
    if (statusRef.current === "playing" || statusRef.current === "loading") pause();
    else resume();
  }, [pause, resume]);

  /** Starts at a verse and goes on from there. */
  const playFrom = useCallback(
    (n: number) => {
      wantPlay.current = true;
      failures.current = 0;
      void loadVerse(Math.min(Math.max(n, 1), latest.current.totalVerses || n));
    },
    [loadVerse]
  );

  /** The verse's own button: pause or go on if it is the current one, else play from it. */
  const playVerse = useCallback(
    (n: number) => (trackRef.current?.verse === n ? toggle() : playFrom(n)),
    [playFrom, toggle]
  );

  const step = useCallback(
    (by: number) => {
      const track = trackRef.current;
      if (!track) return;
      // Like a music player: "previous" well into a verse starts it again.
      if (by < 0 && !track.pieces.length && (audioRef.current?.currentTime ?? 0) > 3) return playFrom(track.verse);
      const next = track.verse + by;
      if (next < 1 || next > latest.current.totalVerses) return;
      failures.current = 0;
      void loadVerse(next);
    },
    [loadVerse, playFrom]
  );
  const next = useCallback(() => step(1), [step]);
  const prev = useCallback(() => step(-1), [step]);

  const seek = useCallback((to: number) => {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;
    audio.currentTime = to;
    setTime(to);
  }, []);

  const setReciter = useCallback(
    (reciterId: number) => {
      setSettings((s) => ({ ...s, reciterId }));
      latest.current.settings = { ...latest.current.settings, reciterId };
      const track = trackRef.current;
      if (track && !track.pieces.length) void loadVerse(track.verse);
    },
    [loadVerse, setSettings]
  );

  const setRate = useCallback(
    (rate: number) => {
      setSettings((s) => ({ ...s, rate }));
      const audio = audioRef.current;
      if (audio) audio.defaultPlaybackRate = audio.playbackRate = rate;
    },
    [setSettings]
  );

  const cycleRepeat = useCallback(() => {
    const order: RepeatMode[] = ["off", "surah", "verse"];
    setSettings((s) => ({ ...s, repeat: order[(order.indexOf(s.repeat) + 1) % order.length] }));
  }, [setSettings]);

  const toggleTranslation = useCallback(() => {
    setSettings((s) => ({ ...s, translation: !s.translation }));
  }, [setSettings]);

  const reciter = RECITERS.find((r) => r.id === settings.reciterId) ?? RECITERS[0];

  // Lock screen and headset controls.
  useEffect(() => {
    if (!("mediaSession" in navigator) || verse === null) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: `${surahName} · ${verse}`,
      artist: reciter.name,
      album: "IhsanWealth",
      artwork: [{ src: "/icon-512.png", sizes: "512x512", type: "image/png" }],
    });
    const actions: [MediaSessionAction, MediaSessionActionHandler][] = [
      ["play", resume],
      ["pause", pause],
      ["previoustrack", prev],
      ["nexttrack", next],
      ["stop", stop],
      ["seekto", (details) => seek(details.seekTime ?? 0)],
    ];
    for (const [action, handler] of actions) navigator.mediaSession.setActionHandler(action, handler);
    return () => {
      for (const [action] of actions) navigator.mediaSession.setActionHandler(action, null);
      navigator.mediaSession.metadata = null;
    };
  }, [verse, surahName, reciter, resume, pause, prev, next, stop, seek]);

  useEffect(() => {
    if ("mediaSession" in navigator) {
      navigator.mediaSession.playbackState = status === "idle" ? "none" : status === "paused" ? "paused" : "playing";
    }
  }, [status]);

  return {
    verse,
    status,
    isPlaying: status === "playing" || status === "loading",
    translating,
    failed,
    time,
    duration,
    reciter,
    repeat: settings.repeat,
    rate: settings.rate,
    translationEnabled: settings.translation,
    playFrom,
    playVerse,
    toggle,
    stop,
    next,
    prev,
    seek,
    setReciter,
    setRate,
    cycleRepeat,
    toggleTranslation,
  };
}

export type QuranAudio = ReturnType<typeof useQuranAudio>;
