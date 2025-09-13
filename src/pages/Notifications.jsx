import { useEffect, useState } from "react";

const API_BASE =
  import.meta.env?.VITE_API_BASE || "https://backend-vhlo.onrender.com/api";

export default function Notifications({ palette, lang = "tr", onBack = () => {}, setUnreadCount = () => {} }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      setErr("");
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Giriş yapılmamış.");

        const res = await fetch(`${API_BASE}/Notifications`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Bildirimler alınamadı.");

        const data = await res.json();
        setItems(data || []);
        setUnreadCount(0); 
      } catch (e) {
        setErr(e.message || "Hata oluştu.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <section className="notif-wrap">
      <div className="notif-panel">
        <h2 className="notif-title">
          {lang === "tr" ? "Bildirimler" : "Notifications"}
        </h2>
        <p className="notif-muted notif-sm">
          {lang === "tr"
            ? "Kapsül hareketleri, açılma bildirimleri ve sistem mesajları burada görünür."
            : "Capsule activity, unlock alerts and system messages appear here."}
        </p>

        {loading && <div className="notif-muted">Yükleniyor...</div>}
        {err && <div className="notif-error">{err}</div>}

        {!loading && !err && items.length === 0 && (
          <div className="notif-muted notif-sm notif-empty">
            {lang === "tr"
              ? "Henüz bir bildirimin yok."
              : "You have no notifications yet."}
          </div>
        )}

        {!loading && !err && items.length > 0 && (
          <div className="notif-list">
            {items.map((n) => (
              <div
                key={n.id}
                className={`notif-card ${n.isRead ? "" : "notif-unread"}`}
              >
                <div className="notif-content">{n.message}</div>
                <div className="notif-time">
                  {new Date(n.createdAt).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="notif-navrow">
          <button className="notif-ghost" onClick={onBack}>
            {lang === "tr" ? "Geri Dön" : "Go Back"}
          </button>
        </div>
      </div>
    </section>
  );
}