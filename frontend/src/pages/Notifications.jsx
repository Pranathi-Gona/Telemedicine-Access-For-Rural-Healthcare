import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  fetchMyNotifications,
  markNotificationRead,
} from "../services/notifications";
import SkeletonCard from "../components/SkeletonCard";

function Notifications() {
  const { t } = useTranslation();
  const [notifications, setNotifications] = useState(null);

  const load = () =>
    fetchMyNotifications().then((res) => setNotifications(res.data));

  useEffect(() => {
    load();
  }, []);

  const handleMarkRead = async (id) => {
    await markNotificationRead(id);
    await load();
  };

  if (!notifications) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-3)",
        }}
      >
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  return (
    <div>
      <h1 className="fade-in-up">{t("notifications.title")}</h1>

      {notifications.length === 0 ? (
        <p className="state-message">{t("notifications.empty")}</p>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-3)",
          }}
        >
          {notifications.map((n) => (
            <div
              key={n.id}
              className="card"
              style={{ opacity: n.is_read ? 0.6 : 1 }}
            >
              <strong>{n.title}</strong>

              <p>{n.message}</p>

              {!n.is_read && (
                <button onClick={() => handleMarkRead(n.id)}>
                  {t("notifications.markRead")}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Notifications;
