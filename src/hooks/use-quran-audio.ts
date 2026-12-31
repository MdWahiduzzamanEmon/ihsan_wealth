"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useLocalStorage, writeStored } from "@/hooks/use-local-storage";
import { LISTENING_KEY } from "@/hooks/use-quran-bookmark";
import { SURAHS } from "@/lib/surah-names";
import { DEFAULT_RECITER_ID, RECITERS, TRANSLATION_IDS, type Verse } from "@/lib/quran-config";
import { takeAudioFocus } from "@/lib/audio-focus";
import { speechUrl, splitForSpeech } from "@/lib/speech-text";
import { isKept, opensWithBismillah, playableUrl, recitationUrls } from "@/lib/quran-offline";
import type { TransLang } from "@/lib/islamic-content";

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
  /** A surah that ends is followed by the next one, to the end of the Quran. */
  autoNext: true,
};

/** What the audio element is holding: a verse's recitation, or one piece of its translation. */
interface Track {
  surah: number;
  verse: number;
  /** Empty for the recitation. */
  pieces: string[];
  piece: number;
  /** The Bismillah a surah is begun with, before its first verse. */
  opening?: boolean;
}

const LAST_SURAH = SURAHS.length;
const versesIn = (surah: number) => SURAHS[surah - 1]?.[2] ?? 0;
/** The recitation: any surah, verse by verse, and on into the next. One of these serves the whole site. */
export function useQuranAudio(lang: TransLang) {
  const [settings, setSettings] = useLocalStorage("quran-player", DEFAULT_SETTINGS);
  const [verse, setVerse] = useState<number | null>(null);
  const [surah, setSurah] = useState<number | null>(null);
  const [status, setStatusState] = useState<PlayerStatus>("idle");
  const [translating, setTranslating] = useState(false);
  const [failed, setFailed] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  /** The blob address the element holds when it plays a saved copy. */
  const blob = useRef("");
  const release = useCallback((next = "") => {
    if (blob.current) URL.revokeObjectURL(blob.current);
    blob.current = next.startsWith("blob:") ? next : "";
  }, []);
  const trackRef = useRef<Track | null>(null);
  const statusRef = useRef<PlayerStatus>("idle");
  /** Each load has a number; an answer for an older one is dropped. */
  const request = useRef(0);
  const wantPlay = useRef(false);
  const failures = useRef(0);
  const latest = useRef({ settings, lang });
  latest.current = { settings, lang };
  /** The verses a surah page already has on it; the translation of any other is fetched when needed. */
  const known = useRef<{ surah: number; verses: Verse[] }>({ surah: 0, verses: [] });
  const offerVerses = useCallback((surah: number, verses: Verse[]) => {
    known.current = { surah, verses };
  }, []);

  const setStatus = useCallback((next: PlayerStatus) => {
    statusRef.current = next;
    setStatusState(next);
  }, []);

  const pause = useCallback(() => {
    wantPlay.current = false;
    audioRef.current?.pause();
    if (statusRef.current !== "idle") setStatus("paused");
  }, [setStatus]);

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
    release();
    setStatus("idle");
    setSurah(null);
    setVerse(null);
    setFailed(false);
    setTime(0);
    setDuration(0);
  }, [setStatus, release]);

  const load = useCallback(
    async (track: Track) => {
      const audio = audioRef.current;
      if (!audio) return;
      const id = ++request.current;
      trackRef.current = track;
      setStatus(wantPlay.current ? "loading" : "paused");
      setSurah(track.surah);
      setVerse(track.verse);
      setTranslating(track.pieces.length > 0);
      setFailed(false);
      setTime(0);
      setDuration(0);
      audio.pause();
      // Where the listener is, for later. A full or blocked storage must not stop the sound.
      try {
        writeStored(LISTENING_KEY, { surah: track.surah, verse: track.verse });
        writeStored(`quran-last-verse-${track.surah}`, track.verse);
      } catch {}

      const { settings, lang } = latest.current;
      let url: string | undefined;
      if (track.pieces.length) {
        url = speechUrl(lang, track.pieces[track.piece]);
      } else if (track.opening) {
        // The first verse of Al-Fatihah is the Bismillah, in the same reciter's voice.
        url = (await recitationUrls(settings.reciterId, 1).catch(() => null))?.get(1);
      } else {
        const urls = await recitationUrls(settings.reciterId, track.surah).catch(() => null);
        url = urls?.get(track.verse);
        // Warm up the next verse so the gap between verses stays short.
        const next = urls?.get(track.verse + 1);
        if (next) void isKept(next).then((saved) => !saved && (new Audio(next).preload = "auto"));
        // Near the end, have the next surah's list in hand: with the phone locked there is no time to spare.
        if (settings.autoNext !== false && track.surah < LAST_SURAH && versesIn(track.surah) - track.verse <= 2) {
          void recitationUrls(settings.reciterId, track.surah + 1).catch(() => {});
          void recitationUrls(settings.reciterId, 1).catch(() => {});
        }
      }
      // A saved copy plays without internet.
      const src = url && (await playableUrl(url).catch(() => url));
      if (id !== request.current) {
        if (src?.startsWith("blob:")) URL.revokeObjectURL(src);
        return;
      }

      // A missing address fails the same way as one that will not play: through the error event.
      audio.src = src ?? "data:audio/mpeg;base64,";
      release(src);
      audio.defaultPlaybackRate = audio.playbackRate = settings.rate;
      if (!wantPlay.current) return;
      takeAudioFocus(audio, pause);
      // Only a refusal to autoplay is handled here; a bad file raises the error event.
      audio.play().catch((err: Error) => {
        if (id === request.current && err.name === "NotAllowedError") {
          wantPlay.current = false;
          setStatus("paused");
        }
      });
    },
    [setStatus, release, pause]
  );

  const loadVerse = useCallback((surah: number, n: number) => load({ surah, verse: n, pieces: [], piece: 0 }), [load]);

  /** Starts a surah at a verse; from the first, with its Bismillah. */
  const enter = useCallback(
    (surah: number, n = 1) => load({ surah, verse: n, pieces: [], piece: 0, opening: n === 1 && opensWithBismillah(surah) }),
    [load]
  );

  /** What follows the track that just ended. */
  const advance = useCallback(async () => {
    const track = trackRef.current;
    if (!track) return;
    failures.current = 0;
    const { settings, lang } = latest.current;
    const { surah, verse } = track;

    if (track.opening) return load({ ...track, opening: false });
    if (track.pieces.length && track.piece + 1 < track.pieces.length) {
      return load({ ...track, piece: track.piece + 1 });
    }
    // The translation is made into speech on the server, so offline it is passed over.
    if (!track.pieces.length && settings.translation && navigator.onLine) {
      const id = request.current;
      let text = known.current.surah === surah ? known.current.verses.find((v) => v.verse_number === verse)?.translations?.[0]?.text : undefined;
      if (!text) {
        text = await fetch(`/api/quran?path=verses/by_key/${surah}:${verse}&translations=${TRANSLATION_IDS[lang]}`)
          .then((res) => res.json())
          .then((data) => data.verse?.translations?.[0]?.text as string | undefined)
          .catch(() => undefined);
        if (id !== request.current) return;
      }
      const pieces = text ? splitForSpeech([text]) : [];
      if (pieces.length) return load({ surah, verse, pieces, piece: 0 });
    }

    if (settings.repeat === "verse") return loadVerse(surah, verse);
    if (verse < versesIn(surah)) return loadVerse(surah, verse + 1);
    if (settings.repeat === "surah") return enter(surah);
    if (settings.autoNext !== false && surah < LAST_SURAH) return enter(surah + 1);
    stop();
  }, [load, loadVerse, enter, stop]);

  const fail = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    // A translation that will not play is left out; the recitation goes on.
    if (track.pieces.length) {
      trackRef.current = { ...track, piece: track.pieces.length - 1 };
      return void advance();
    }
    failures.current++;
    if (failures.current < MAX_FAILURES) {
      // A Bismillah that will not load must not hold up the surah.
      if (track.opening) return void load({ ...track, opening: false });
      if (track.verse < versesIn(track.surah)) return void loadVerse(track.surah, track.verse + 1);
    }
    wantPlay.current = false;
    setFailed(true);
    setStatus("paused");
  }, [load, loadVerse, setStatus, advance]);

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

  const resume = useCallback(() => {
    const audio = audioRef.current;
    const track = trackRef.current;
    if (!audio || !track) return;
    wantPlay.current = true;
    if (!audio.getAttribute("src") || audio.error) {
      failures.current = 0;
      return void load(track);
    }
    takeAudioFocus(audio, pause);
    setStatus("loading");
    audio.play().then(() => setStatus("playing")).catch(() => setStatus("paused"));
  }, [load, setStatus, pause]);

  const toggle = useCallback(() => {
    if (statusRef.current === "playing" || statusRef.current === "loading") pause();
    else resume();
  }, [pause, resume]);

  /** Starts at a verse and goes on from there. */
  const playFrom = useCallback(
    (surah: number, n: number) => {
      wantPlay.current = true;
      failures.current = 0;
      void enter(surah, Math.min(Math.max(n, 1), versesIn(surah) || 1));
    },
    [enter]
  );

  /** The verse's own button: pause or go on if it is the current one, else play from it. */
  const playVerse = useCallback(
    (surah: number, n: number) => (trackRef.current?.surah === surah && trackRef.current.verse === n ? toggle() : playFrom(surah, n)),
    [playFrom, toggle]
  );

  const step = useCallback(
    (by: number) => {
      const track = trackRef.current;
      if (!track) return;
      const { surah } = track;
      // Past the Bismillah is the first verse, not the second.
      if (by > 0 && track.opening) return void load({ ...track, opening: false });
      // Like a music player: "previous" well into a verse starts it again.
      if (by < 0 && !track.pieces.length && !track.opening && (audioRef.current?.currentTime ?? 0) > 3) return void loadVerse(surah, track.verse);
      const next = track.verse + by;
      failures.current = 0;
      if (next < 1) return;
      if (next <= versesIn(surah)) return void loadVerse(surah, next);
      if (surah < LAST_SURAH) void enter(surah + 1);
    },
    [load, loadVerse, enter]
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
      if (track && !track.pieces.length) void load(track);
    },
    [load, setSettings]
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

  const toggleAutoNext = useCallback(() => {
    setSettings((s) => ({ ...s, autoNext: s.autoNext === false }));
  }, [setSettings]);

  const toggleTranslation = useCallback(() => {
    setSettings((s) => ({ ...s, translation: !s.translation }));
  }, [setSettings]);

  const reciter = RECITERS.find((r) => r.id === settings.reciterId) ?? RECITERS[0];

  // Lock screen and headset controls.
  useEffect(() => {
    if (!("mediaSession" in navigator) || surah === null || verse === null) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: `${SURAHS[surah - 1][0]} · ${verse}`,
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
  }, [surah, verse, reciter, resume, pause, prev, next, stop, seek]);

  useEffect(() => {
    if ("mediaSession" in navigator) {
      navigator.mediaSession.playbackState = status === "idle" ? "none" : status === "paused" ? "paused" : "playing";
    }
  }, [status]);

  return {
    surah,
    surahName: surah === null ? "" : SURAHS[surah - 1][0],
    totalVerses: surah === null ? 0 : versesIn(surah),
    offerVerses,
    autoNext: settings.autoNext !== false,
    toggleAutoNext,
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
