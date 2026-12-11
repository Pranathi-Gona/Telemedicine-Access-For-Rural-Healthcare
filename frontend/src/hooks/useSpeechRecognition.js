import { useRef, useState, useCallback, useEffect } from "react";

export const LANG_CODES = { en: "en-IN", hi: "hi-IN", pa: "pa-IN" };

export function useSpeechRecognition(lang) {
  const SR =
    typeof window !== "undefined"
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;
  const supported = !!SR;
  const recRef = useRef(null);
  // idle | listening | processing | success | no_speech | denied | error | unsupported
  const [status, setStatus] = useState(supported ? "idle" : "unsupported");
  const [transcript, setTranscript] = useState("");

  const start = useCallback(() => {
    if (!SR) {
      setStatus("unsupported");
      return;
    }
    const rec = new SR();
    rec.lang = LANG_CODES[lang] || "en-IN";
    rec.interimResults = true;
    rec.continuous = false;
    let gotResult = false;

    rec.onstart = () => setStatus("listening");
    rec.onresult = (e) => {
      gotResult = true;
      let text = "";
      for (let i = 0; i < e.results.length; i += 1)
        text += e.results[i][0].transcript;
      setTranscript(text);
      setStatus("processing");
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed")
        setStatus("denied");
      else if (e.error === "no-speech") setStatus("no_speech");
      else setStatus("error");
    };
    rec.onend = () => {
      // Success is only reported if real text was actually recognized.
      setStatus((prev) => {
        if (prev === "processing" && gotResult) return "success";
        if (prev === "listening") return "no_speech";
        return prev;
      });
    };

    recRef.current = rec;
    setTranscript("");
    try {
      rec.start();
    } catch {
      setStatus("error");
    }
  }, [SR, lang]);

  const stop = useCallback(() => {
    recRef.current?.stop();
  }, []);

  useEffect(
    () => () => {
      recRef.current?.abort?.();
    },
    [],
  );

  return { supported, status, transcript, start, stop };
}
