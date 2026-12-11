import { useTranslation } from "react-i18next";
import { useSpeechSynthesis } from "../hooks/useSpeechSynthesis";

// Speech only starts when the person presses Read aloud — never automatically,
// so sensitive health information is not spoken without a deliberate action.
function SpeakControls({ text, lang }) {
  const { t } = useTranslation();
  const {
    supported,
    speaking,
    paused,
    rate,
    setRate,
    voiceMissing,
    speak,
    pause,
    resume,
    stop,
  } = useSpeechSynthesis(lang);

  if (!supported)
    return <p className="text-muted">{t("voice.ttsUnsupported")}</p>;

  return (
    <div style={{ marginTop: "var(--space-3)" }}>
      <div
        style={{
          display: "flex",
          gap: "var(--space-2)",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <button type="button" onClick={() => speak(text)}>
          🔊 {t("voice.readAloud")}
        </button>
        {speaking && !paused && (
          <button type="button" onClick={pause}>
            {t("voice.pause")}
          </button>
        )}
        {speaking && paused && (
          <button type="button" onClick={resume}>
            {t("voice.resume")}
          </button>
        )}
        {speaking && (
          <button type="button" onClick={stop}>
            {t("voice.stopSpeaking")}
          </button>
        )}
        <label>
          {t("voice.speed")}{" "}
          <select
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
          >
            <option value={0.75}>0.75×</option>
            <option value={1}>1×</option>
            <option value={1.25}>1.25×</option>
          </select>
        </label>
      </div>
      {voiceMissing && <p className="text-muted">{t("voice.voiceMissing")}</p>}
    </div>
  );
}

export default SpeakControls;
