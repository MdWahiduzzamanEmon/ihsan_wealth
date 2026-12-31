"use client";

import { useEffect, useRef, useState } from "react";

/** A breath on top of the time the word itself took, for the listener to say it back. */
const GAP_MS = 600;

type Speak = (text: string, onEnd?: (finished: boolean, seconds: number) => void) => void;

/** Says a list of words one after another, leaving room to repeat each, to learn them by heart. */
export function useRecital(words: readonly string[], speak: Speak, stop: () => void) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [times, setTimes] = useState(1);
  const timesRef = useRef(1);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const pause = () => {
    clearTimeout(timer.current);
    setPlaying(false);
    stop();
  };

  function say(at: number, left: number) {
    pause();
    setIndex(at);
    setPlaying(true);
    speak(words[at], (finished, seconds) => {
      if (!finished) return setPlaying(false);
      timer.current = setTimeout(() => {
        if (left > 1) say(at, left - 1);
        else if (at + 1 < words.length) say(at + 1, timesRef.current);
        else {
          setPlaying(false);
          setIndex(0);
        }
      }, seconds * 1000 + GAP_MS);
    });
  }

  return {
    index,
    playing,
    times,
    pause,
    play: () => say(index, timesRef.current),
    /** Moves to another word, saying it if the list is being said. */
    step: (by: number) => {
      const at = Math.min(Math.max(index + by, 0), words.length - 1);
      if (playing) say(at, timesRef.current);
      else setIndex(at);
    },
    setTimes: (value: number) => {
      timesRef.current = value;
      setTimes(value);
    },
  };
}
