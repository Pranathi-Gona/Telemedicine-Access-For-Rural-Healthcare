import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/useAuth";
import { getJoinInfo, endConsultation } from "../services/consultations";
import { Video } from "lucide-react";
import PageHeader from "../components/PageHeader";
import Alert from "../components/Alert";

const JITSI_DOMAIN = import.meta.env.VITE_JITSI_DOMAIN || "meet.jit.si";

function loadJitsiScript() {
  return new Promise((resolve, reject) => {
    if (window.JitsiMeetExternalAPI) {
      resolve();
      return;
    }

    const script = document.createElement("script");

    script.src = `https://${JITSI_DOMAIN}/external_api.js`;

    script.onload = resolve;

    script.onerror = () => {
      reject(new Error("Could not load the Jitsi video service."));
    };

    document.body.appendChild(script);
  });
}

function JitsiRoom() {
  const { t } = useTranslation();

  const { appointmentId } = useParams();

  const navigate = useNavigate();

  const { user } = useAuth();

  const containerRef = useRef(null);

  const apiRef = useRef(null);

  const [joinInfo, setJoinInfo] = useState(null);

  const [error, setError] = useState("");

  /*
   * STEP 1
   * Get consultation information from backend.
   */
  useEffect(() => {
    let cancelled = false;

    getJoinInfo(appointmentId)
      .then((res) => {
        if (cancelled) return;

        setJoinInfo(res.data);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;

        console.error("Consultation join error:", err);

        const message =
          err?.response?.data?.detail ||
          err?.message ||
          "Could not join the consultation.";

        setError(message);
      });

    return () => {
      cancelled = true;
    };
  }, [appointmentId]);

  /*
   * STEP 2
   * Load Jitsi and create the meeting.
   */
  useEffect(() => {
    if (!joinInfo) return;

    let disposed = false;

    async function startJitsi() {
      try {
        await loadJitsiScript();

        if (disposed || !containerRef.current) {
          return;
        }

        /*
         * Clean up an existing Jitsi instance
         * before creating another one.
         */
        if (apiRef.current) {
          apiRef.current.dispose();
          apiRef.current = null;
        }

        apiRef.current = new window.JitsiMeetExternalAPI(JITSI_DOMAIN, {
          roomName: joinInfo.room_name,

          parentNode: containerRef.current,

          width: "100%",

          height: 600,

          userInfo: {
            displayName: user?.full_name || user?.email || "Telemedicine User",
          },

          configOverwrite: {
            prejoinPageEnabled: false,
          },

          interfaceConfigOverwrite: {
            MOBILE_APP_PROMO: false,
          },
        });
      } catch (err) {
        console.error("Jitsi initialization error:", err);

        if (!disposed) {
          setError(
            "Could not load the video service. Check your internet connection and try again.",
          );
        }
      }
    }

    startJitsi();

    return () => {
      disposed = true;

      if (apiRef.current) {
        apiRef.current.dispose();
        apiRef.current = null;
      }
    };
  }, [joinInfo, user]);

  /*
   * Doctor ends consultation.
   */
  const handleEnd = async () => {
    try {
      await endConsultation(appointmentId);

      navigate("/doctor/appointments");
    } catch (err) {
      console.error("Error ending consultation:", err);

      setError(
        err?.response?.data?.detail ||
          err?.message ||
          "Could not end the consultation.",
      );
    }
  };

  const connecting = !joinInfo && !error;

  return (
    <div className="video-shell">
      <PageHeader
        icon={Video}
        tone="blue"
        title={t("jitsi.title")}
        subtitle={
          joinInfo
            ? `${t("jitsi.withLabel")} ${joinInfo.other_participant_name}`
            : undefined
        }
        actions={
          user?.role === "doctor" && !error ? (
            <button type="button" className="danger" onClick={handleEnd}>
              {t("jitsi.endButton")}
            </button>
          ) : null
        }
      />

      {error ? (
        <Alert variant="error">
          {error} <Link to="/">{t("jitsi.backHome")}</Link>
        </Alert>
      ) : (
        <div className="video-frame">
          <div
            ref={containerRef}
            style={{
              width: "100%",
              height: "100%",
            }}
          />

          {connecting && (
            <div className="video-overlay" role="status">
              <span className="spinner" aria-hidden="true" />
              <p>{t("jitsi.connecting")}</p>
            </div>
          )}
        </div>
      )}

      <p className="text-muted">{t("jitsi.cameraHint")}</p>
    </div>
  );
}

export default JitsiRoom;
