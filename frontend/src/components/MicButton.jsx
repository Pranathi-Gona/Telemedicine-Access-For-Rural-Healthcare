import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";

const STATUS_KEY = {
  idle: "voice.statusIdle",
  listening: "voice.statusListening",
  processing: "voice.statusProcessing",
  success: "voice.statusSuccess",
  no_speech: "voice.statusNoSpeech",
  denied: "voice.statusDenied",
  error: "voice.statusError",
  unsupported: "voice.statusUnsupported",
};

// onResult(text) fires once recognition really produced text. The caller puts it
// in an editable field, so the person reviews/edits before submitting anything.
function MicButton({ lang, onResult }) {
  const { t } = useTranslation();
  const { supported, status, transcript, start, stop } =
    useSpeechRecognition(lang);

  useEffect(() => {
    if (status === "success" && transcript.trim()) onResult(transcript.trim());
  }, [status, transcript, onResult]);

  const listening = status === "listening";

  return (
    <div style={{ marginBottom: "var(--space-3)" }}>
      <button
        type="button"
        onClick={listening ? stop : start}
        disabled={!supported}
        aria-pressed={listening}
        aria-label={
          listening ? t("voice.stopListening") : t("voice.startListening")
        }
        style={{ background: listening ? "var(--danger)" : undefined }}
      >
        🎤 {listening ? t("voice.stopListening") : t("voice.startListening")}
      </button>
      <p
        role="status"
        aria-live="polite"
        className="text-muted"
        style={{ marginTop: "var(--space-1)" }}
      >
        {t(STATUS_KEY[status])}
        {status === "processing" && transcript ? `: ${transcript}` : ""}
      </p>
      <p className="text-muted" style={{ fontSize: "var(--font-size-sm)" }}>
        {t("voice.privacy")}
      </p>
    </div>
  );
}

export default MicButton;
