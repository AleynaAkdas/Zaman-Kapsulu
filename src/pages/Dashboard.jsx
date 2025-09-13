import { useEffect, useState } from "react";

const API_BASE =
  import.meta.env?.VITE_API_BASE || "https://backend-vhlo.onrender.com/api";

export default function Dashboard({ onCreate, onOpen, palette }) {
  const [sent, setSent] = useState([]);
  const [received, setReceived] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      setErr("");
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Giriş yapılmamış.");

        const res = await fetch(`${API_BASE}/Capsules/mine`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          const msg = await safeMessage(res);
          throw new Error(msg || "Kapsüller alınamadı.");
        }
        const data = await res.json();
        setSent(data.sent || []);
        setReceived(data.received || []);
      } catch (e) {
        setErr(e.message || "Hata oluştu.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <section className="dashboard-wrap">
      <div className="dashboard-panel">
        <h2 className="dashboard-title">Panon</h2>
        <p className="dashboard-muted dashboard-sm">
          Burada gönderilen ve alınan kapsüllerini yönetebilirsin.
        </p>

        {loading && <div className="dashboard-muted">Yükleniyor...</div>}
        {err && <div className="dashboard-muted dashboard-error">{err}</div>}

        {!loading && !err && (
          <>
            <h3 className="dashboard-subtitle dashboard-mt-lg">
              Gönderilen Kapsüller
            </h3>
            <div className="dashboard-grid dashboard-mt">
              {sent.map((c) => (
                <CapsuleCard
                  key={c.id}
                  capsule={c}
                  onClick={() => onOpen(c.id)}
                />
              ))}
              <NewCapsuleCard onClick={onCreate} />
            </div>

            <h3 className="dashboard-subtitle dashboard-mt-xl">
              Alınan Kapsüller
            </h3>
            <div className="dashboard-grid">
              {received.map((c) => (
                <CapsuleCard
                  key={c.id}
                  capsule={c}
                  onClick={() => onOpen(c.id)}
                />
              ))}
              <NewCapsuleCard onClick={onCreate} />
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function CapsuleCard({ capsule, onClick }) {
  const label = capsule.isDraft
    ? "Taslak"
    : capsule.isOpened
    ? "Açılmış"
    : "Mühürlü";
  const unlock = capsule.unLockAt
    ? ` • Açılma: ${new Date(capsule.unLockAt).toLocaleString()}`
    : "";

  return (
    <div className="dashboard-card">
      <div className="dashboard-semi">“{capsule.title || "—"}”</div>
      <div className="dashboard-muted dashboard-xs">
        Durum: {label}
        {unlock}
      </div>
      <div className="dashboard-row dashboard-mt">
        <button className="dashboard-ghost" onClick={onClick}>
          {capsule.isDraft ? "Düzenlemeye Devam" : "Görüntüle"}
        </button>
      </div>
    </div>
  );
}

function NewCapsuleCard({ onClick }) {
  return (
    <div className="dashboard-card dashboard-center">
      <button className="dashboard-primary" onClick={onClick}>
        Yeni Kapsül
      </button>
    </div>
  );
}

async function safeMessage(res) {
  try {
    const data = await res.json();
    return data?.message || data?.error || null;
  } catch {
    return null;
  }
}
