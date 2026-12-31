/** One voice at a time: whoever starts playing pauses the one that was playing. */
let current: HTMLAudioElement | null = null;

export function takeAudioFocus(audio: HTMLAudioElement) {
  if (current && current !== audio) current.pause();
  current = audio;
}
