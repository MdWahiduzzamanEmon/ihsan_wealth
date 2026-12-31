/** One voice at a time: whoever starts playing pauses the one that was playing. */
let current: HTMLAudioElement | null = null;
let lost: (() => void) | undefined;

/** `onLost` is for a player that may be between two files, where pausing the element alone does nothing. */
export function takeAudioFocus(audio: HTMLAudioElement, onLost?: () => void) {
  if (current && current !== audio) {
    current.pause();
    lost?.();
  }
  current = audio;
  lost = onLost;
}
