import type { Language } from "./types";

const langMap: Record<Language, string> = {
  en: "en-IN",
  ta: "ta-IN",
  hi: "hi-IN",
};

export function canUseSpeechRecognition() {
  if (typeof window === "undefined") return false;
  return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function canUseSpeechSynthesis() {
  return typeof window !== "undefined" && !!window.speechSynthesis;
}

export function speak(text: string, language: Language, onEnd?: () => void) {
  if (!canUseSpeechSynthesis()) {
    onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = langMap[language];
  utter.rate = 0.92;
  utter.onend = () => onEnd?.();
  utter.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utter);
}

export function stopSpeaking() {
  if (canUseSpeechSynthesis()) window.speechSynthesis.cancel();
}

export type RecognitionHandle = {
  stop: () => void;
};

export function startRecognition(options: {
  language: Language;
  continuous?: boolean;
  onResult: (text: string, isFinal: boolean) => void;
  onError?: (message: string) => void;
  onEnd?: () => void;
}): RecognitionHandle | null {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    options.onError?.("Speech recognition is not available in this browser.");
    return null;
  }

  const recognition = new SR();
  recognition.lang = langMap[options.language];
  recognition.continuous = options.continuous ?? true;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event: SpeechRecognitionEvent) => {
    let interim = "";
    let finalText = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      if (result.isFinal) finalText += result[0].transcript;
      else interim += result[0].transcript;
    }
    if (finalText) options.onResult(finalText.trim(), true);
    else if (interim) options.onResult(interim.trim(), false);
  };

  recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
    if (event.error === "no-speech") return;
    if (event.error === "aborted") return;
    options.onError?.(event.error);
  };

  recognition.onend = () => options.onEnd?.();
  recognition.start();

  return {
    stop: () => {
      try {
        recognition.onend = null;
        recognition.stop();
      } catch {
        /* ignore */
      }
    },
  };
}

declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}
