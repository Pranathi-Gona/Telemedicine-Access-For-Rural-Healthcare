import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/useAuth";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";
import { useSpeechSynthesis } from "../hooks/useSpeechSynthesis";
import { persistLanguage } from "../i18n/i18n";
import {
  matchCommand,
  resolveTarget,
  SUGGESTIONS,
} from "../utils/voiceCommands";

const LANG_NAMES = { en: "English", hi: "हिंदी", pa: "ਪੰਜਾਬੀ" };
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

function VoiceAssistant() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const lang = (i18n.language || "en").slice(0, 2);

  const { supported, status, transcript, start, stop } =
    useSpeechRecognition(lang);
  const tts = useSpeechSynthesis(lang);

  const [text, setText] = useState("");
  const [feedback, setFeedback] = useState("");
  const [pending, setPending] = useState(null);
  const [history, setHistory] = useState([]);
  const [voiceOut, setVoiceOut] = useState(false);
  const lastHandled = useRef("");

  const respond = (input, message) => {
    setFeedback(message);
    setHistory((prev) => [{ input, message }, ...prev].slice(0, 5));
    if (voiceOut) tts.speak(message);
  };

  const openingMessage = (target) =>
    target.key === "specialty"
      ? t("voiceAssistant.searchingSpecialty", {
          specialization: target.specialization,
        })
      : t("voiceAssistant.opening", {
          target: t(`voiceAssistant.target_${target.key}`),
        });

  const go = (target, input) => {
    setPending(null);
    respond(input, openingMessage(target));
    navigate(target.path);
  };

  const run = (raw) => {
    const input = raw.trim();
    if (!input) return;
    setPending(null);
    const result = matchCommand(input);

    if (result.type === "unknown")
      return respond(input, t("voiceAssistant.notUnderstood"));
    if (result.type === "ambiguous")
      return respond(input, t("voiceAssistant.ambiguous"));
    if (result.type === "clarify")
      return respond(input, t("voiceAssistant.askLanguage"));

    const { command, params } = result;
    if (command.id === "help") return respond(input, t("voiceAssistant.help"));
    if (command.id === "nearby")
      return respond(input, t("voiceAssistant.nearbyUnavailable"));
    if (command.id === "changeLanguage") {
      persistLanguage(params.lang);
      const fixedT = i18n.getFixedT(params.lang);
      return respond(
        input,
        fixedT("voiceAssistant.languageChanged", {
          language: LANG_NAMES[params.lang],
        }),
      );
    }

    const target = resolveTarget(command.id, user?.role, params);
    if (!target) return respond(input, t("voiceAssistant.notForRole"));

    if (command.sensitive) {
      setPending({ target, input });
      return respond(
        input,
        t("voiceAssistant.confirmPrompt", {
          target: t(`voiceAssistant.target_${target.key}`),
        }),
      );
    }
    return go(target, input);
  };

  // Run once per freshly recognized phrase (real recognition result only).
  useEffect(() => {
    if (
      status === "success" &&
      transcript.trim() &&
      lastHandled.current !== transcript
    ) {
      lastHandled.current = transcript;
      setText(transcript);
      run(transcript);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, transcript]);

  const listening = status === "listening";

  return (
    <div>
      <h1 className="fade-in-up">{t("voiceAssistant.title")}</h1>
      <p className="text-muted">{t("voiceAssistant.subtitle")}</p>

      <div
        className="card"
        style={{
          textAlign: "center",
          background: "var(--gradient-hero)",
          marginBottom: "var(--space-4)",
        }}
      >
        <label>
          {t("voiceAssistant.languageLabel")}{" "}
          <select
            value={lang}
            onChange={(e) => persistLanguage(e.target.value)}
          >
            {Object.entries(LANG_NAMES).map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
        </label>

        <div style={{ margin: "var(--space-4) 0" }}>
          <button
            type="button"
            className={`mic-big ${listening ? "listening" : ""}`}
            onClick={listening ? stop : start}
            disabled={!supported}
            aria-pressed={listening}
            aria-label={
              listening
                ? t("voice.stopListening")
                : t("voiceAssistant.tapToSpeak")
            }
          >
            🎤
          </button>
        </div>

        <div className={`wave ${listening ? "active" : ""}`} aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        <p role="status" aria-live="polite">
          {listening ? t("voice.statusListening") : t(STATUS_KEY[status])}
        </p>
        <p className="text-muted" style={{ fontSize: "var(--font-size-sm)" }}>
          {t("voice.privacy")}
        </p>
      </div>

      <form
        className="card"
        style={{ marginBottom: "var(--space-4)" }}
        onSubmit={(e) => {
          e.preventDefault();
          run(text);
        }}
      >
        <label htmlFor="voice-text">
          <strong>{t("voiceAssistant.recognizedHeading")}</strong>
        </label>
        <div
          style={{
            display: "flex",
            gap: "var(--space-2)",
            flexWrap: "wrap",
            marginTop: "var(--space-2)",
          }}
        >
          <input
            id="voice-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t("voiceAssistant.editPlaceholder")}
            style={{
              flex: 1,
              minWidth: 200,
              minHeight: "var(--touch-target-min)",
            }}
          />
          <button type="submit" disabled={!text.trim()}>
            {t("voiceAssistant.runButton")}
          </button>
        </div>

        <label style={{ display: "block", marginTop: "var(--space-3)" }}>
          <input
            type="checkbox"
            checked={voiceOut}
            onChange={(e) => setVoiceOut(e.target.checked)}
          />{" "}
          {t("voiceAssistant.voiceOutLabel")}
        </label>
        {tts.speaking && (
          <button
            type="button"
            onClick={tts.stop}
            style={{ marginTop: "var(--space-2)" }}
          >
            {t("voice.stopSpeaking")}
          </button>
        )}
        {voiceOut && tts.voiceMissing && (
          <p className="text-muted">{t("voice.voiceMissing")}</p>
        )}
      </form>

      {feedback && (
        <div
          className="card fade-in-up"
          role="status"
          style={{
            marginBottom: "var(--space-4)",
            borderTop: "4px solid var(--accent)",
          }}
        >
          <p>{feedback}</p>
          {pending && (
            <div style={{ display: "flex", gap: "var(--space-2)" }}>
              <button
                type="button"
                onClick={() => go(pending.target, pending.input)}
              >
                {t("voiceAssistant.yes")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPending(null);
                  setFeedback("");
                }}
              >
                {t("voiceAssistant.no")}
              </button>
            </div>
          )}
        </div>
      )}

      <section style={{ marginBottom: "var(--space-4)" }}>
        <h2>{t("voiceAssistant.suggestedHeading")}</h2>
        <div
          style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}
        >
          {SUGGESTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setText(s.run);
                run(s.run);
              }}
            >
              {t(`voiceAssistant.cmd_${s.id}`)}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2>{t("voiceAssistant.historyHeading")}</h2>
        {history.length === 0 ? (
          <p className="text-muted">{t("voiceAssistant.historyEmpty")}</p>
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "var(--space-2)",
            }}
          >
            {history.map((h, i) => (
              <div key={i} className="card">
                <strong>“{h.input}”</strong>
                <p className="text-muted">{h.message}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default VoiceAssistant;
