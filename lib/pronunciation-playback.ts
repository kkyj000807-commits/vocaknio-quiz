import { PRONUNCIATION_RATE, selectAmericanVoice } from "./us-pronunciation";
import type { PronunciationPreference } from "./pronunciation-preference";

export type PronunciationStatus = { speaking: boolean; starting?: boolean; source: "synthesis" | "recording"; failed: boolean };
type Request = { text: string; preference: PronunciationPreference; recordingUrl?: string; useDefaultVoice?: boolean; onStatus: (value: PronunciationStatus) => void };
type Environment = Pick<Window & typeof globalThis, "speechSynthesis" | "SpeechSynthesisUtterance" | "Audio">;
const START_TIMEOUT_MS = 2200;

/** One owner across word, sentence and preview buttons. Old callbacks cannot
 * start fallback audio after another button was pressed or the owner unmounted. */
export function createPronunciationPlayer(env: Environment) {
  let stopActive: (() => void) | undefined;
  return {
    play(request: Request): () => void {
      stopActive?.();
      let active = true;
      let audio: HTMLAudioElement | undefined;
      let utterance: SpeechSynthesisUtterance | undefined;
      let startTimer: ReturnType<typeof setTimeout> | undefined;
      let source: PronunciationStatus["source"] = "synthesis";
      const clearStart = () => {
        if (startTimer !== undefined) clearTimeout(startTimer);
        startTimer = undefined;
      };
      const report = (speaking: boolean, starting = false) => {
        if (active) request.onStatus({ speaking, starting, source, failed: false });
      };
      const clearAudio = (interrupt: boolean) => {
        if (!audio) return;
        audio.onended = null; audio.onerror = null; audio.onplaying = null;
        if (interrupt) { try { audio.pause(); } catch { /* detached media */ } }
        audio = undefined;
      };
      const finish = (failed: boolean, interrupt: boolean) => {
        if (!active) return;
        active = false;
        clearStart();
        clearAudio(interrupt);
        if (utterance) {
          utterance.onend = null; utterance.onerror = null; utterance.onstart = null;
          if (interrupt) { try { env.speechSynthesis?.cancel(); } catch { /* unavailable engine */ } }
          utterance = undefined;
        }
        if (stopActive === stop) stopActive = undefined;
        request.onStatus({ speaking: false, starting: false, source, failed });
      };
      const stop = () => finish(false, true);
      const waitForStart = (onTimeout = () => finish(true, true)) => {
        clearStart();
        startTimer = setTimeout(onTimeout, START_TIMEOUT_MS);
        report(false, true);
      };
      const started = () => { clearStart(); report(true); };
      stopActive = stop;
      const canSynthesize = !!(env.speechSynthesis && env.SpeechSynthesisUtterance);
      const speak = (useDefault = !!request.useDefaultVoice) => {
        if (!active) return;
        source = "synthesis";
        if (!canSynthesize) { finish(true, false); return; }
        try {
          let synthesisStarted = false;
          utterance = new env.SpeechSynthesisUtterance(request.text.trim());
          utterance.lang = "en-US";
          utterance.rate = PRONUNCIATION_RATE;
          utterance.pitch = 1;
          utterance.volume = 1;
          // Query on every click: delayed voice lists and removed/manual voices
          // must not leave a stale object. If empty, retain the user gesture and
          // use the OS en-US fallback; never replay automatically on voiceschanged.
          if (!useDefault) {
            // Native utterances already default to null. Some engines reject
            // assigning null or assigning a voice removed since enumeration.
            try {
              const voice = selectAmericanVoice(env.speechSynthesis.getVoices(), request.preference.voiceURI);
              if (voice) utterance.voice = voice;
            } catch { /* The OS can still resolve en-US. */ }
          }
          const current = utterance;
          const retry = (interrupt: boolean) => {
            if (!active || current !== utterance) return;
            if (synthesisStarted || !current.voice || useDefault) { finish(true, interrupt); return; }
            clearStart();
            current.onstart = null; current.onend = null; current.onerror = null;
            utterance = undefined;
            if (interrupt) { try { env.speechSynthesis.cancel(); } catch { /* unavailable */ } }
            speak(true);
          };
          utterance.onstart = () => {
            if (!active || current !== utterance) return;
            synthesisStarted = true; started();
          };
          // A terminal event without playback silently hid some failures and
          // prevented the button from retrying with the OS default.
          utterance.onend = () => {
            if (current !== utterance) return;
            if (!synthesisStarted) retry(false);
            else finish(false, false);
          };
          utterance.onerror = event => {
            if (current !== utterance) return;
            if (event?.error === 'canceled' || event?.error === 'interrupted') finish(true, false);
            else retry(false);
          };
          if (env.speechSynthesis.paused) env.speechSynthesis.resume();
          waitForStart(() => retry(true));
          try { env.speechSynthesis.speak(current); } catch { retry(true); }
        } catch { finish(true, true); }
      };
      if (!request.text.trim()) { finish(true, false); return stop; }
      if (request.recordingUrl && env.Audio && (!canSynthesize || (request.preference.preferRecording && !request.useDefaultVoice))) {
        source = "recording";
        let fellBack = false;
        const fallback = () => {
          if (!active || fellBack) return;
          fellBack = true;
          clearStart();
          clearAudio(true);
          speak();
        };
        try {
          const recording = new env.Audio(request.recordingUrl);
          audio = recording;
          let audibleStart = false;
          recording.onplaying = () => { if (audio === recording) { audibleStart = true; started(); } };
          recording.onended = () => {
            if (audio !== recording) return;
            if (audibleStart) finish(false, false);
            else fallback();
          };
          recording.onerror = fallback;
          waitForStart(fallback);
          void audio.play().catch(fallback);
        } catch { fallback(); }
      } else speak();
      return stop;
    },
  };
}

let player: ReturnType<typeof createPronunciationPlayer> | undefined;
export function playPronunciation(request: Request) {
  if (typeof window === "undefined") return () => undefined;
  player ??= createPronunciationPlayer(window);
  return player.play(request);
}
