import { useEffect, useMemo, useState } from "react";

const API_BASE =
  import.meta.env?.VITE_API_BASE || "https://backend-vhlo.onrender.com/api";

export default function OpenCapsule({
  onBack,
  palette,
  capsuleId: capsuleIdProp,
}) {
  const [capsule, setCapsule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [opening, setOpening] = useState(false);
  const [err, setErr] = useState("");

  const capsuleId =
    capsuleIdProp || Number(sessionStorage.getItem("selectedCapsuleId"));

  useEffect(() => {
    if (!capsuleId) {
      setLoading(false);
      setErr("Kapsül kimliği bulunamadı. Panoya dönüp bir kapsül seç.");
      return;
    }

    (async () => {
      setLoading(true);
      setErr("");
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Giriş yapmalısın.");

        const res = await fetch(`${API_BASE}/Capsules/${capsuleId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) {
          const msg = await safeMessage(res);
          throw new Error(msg || "Kapsül detayı alınamadı.");
        }

        const data = await res.json();
        setCapsule(data);
      } catch (e) {
        setErr(e.message || "Bir hata oluştu.");
      } finally {
        setLoading(false);
      }
    })();
  }, [capsuleId]);

  const countdown = useMemo(() => {
    if (!capsule?.unLockAt) return null;
    const t = new Date(capsule.unLockAt).getTime();
    const diff = Math.max(t - Date.now(), 0);
    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);
    return { d, h, m, s, ms: diff };
  }, [capsule?.unLockAt]);

  const canOpen = capsule?.isLocked === false || countdown?.ms === 0;

  const openNow = async () => {
    if (!capsuleId) return;
    setOpening(true);
    setErr("");
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Giriş yapmalısın.");

      const res = await fetch(`${API_BASE}/Capsules/${capsuleId}/open`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        const msg = await safeMessage(res);
        if (res.status === 400) throw new Error("Vadesi gelmedi.");
        if (res.status === 409) throw new Error("Kapsül zaten açıldı.");
        throw new Error(msg || "Kapsül açılamadı.");
      }

      const ref = await fetch(`${API_BASE}/Capsules/${capsuleId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (ref.ok) {
        const data = await ref.json();
        setCapsule(data);
      }
    } catch (e) {
      setErr(e.message || "Bir hata oluştu.");
    } finally {
      setOpening(false);
    }
  };

  return (
    <section className="vault-wrap center">
      <div className="vault-panel center">
        <h2 className="vault-title">Kapsül</h2>
        <p className="vault-muted vault-sm">
          Açıldığında içerik görünür; vadesi gelmemişse kilitli kalır.
        </p>

        {loading && <div className="vault-muted">Yükleniyor...</div>}
        {err && <div className="vault-error">{err}</div>}

        {!loading && !err && capsule && (
          <div className="vault-details">
            <MetaRow label="Başlık" value={capsule.title} />
            <MetaRow
              label="Durum"
              value={
                capsule.isOpened
                  ? "Açıldı"
                  : capsule.isLocked
                  ? "Mühürlü"
                  : "Açılabilir"
              }
            />
            <MetaRow label="Hedef E-posta" value={capsule.targetEmail} />
            <MetaRow label="Oluşturma" value={fmt(capsule.createdAt)} />
            <MetaRow label="Mühürlenme" value={fmt(capsule.sealedAt)} />
            <MetaRow label="Açılma Tarihi" value={fmt(capsule.unLockAt)} />
            <MetaRow label="Açıldığı An" value={fmt(capsule.openedAt)} />

            {capsule.isLocked && countdown?.ms > 0 && (
              <div className="vault-countdown">
                Kilitli • {countdown.d}g {countdown.h}s {countdown.m}d{" "}
                {countdown.s}sn
              </div>
            )}

            <div className="vault-content-box">
              <div className="vault-muted vault-xs">İçerik</div>
              <div className="vault-pre vault-sm">
                {capsule.content === null
                  ? "🔒 İçerik mühürlü. Vadesi dolduğunda görünür."
                  : capsule.content}
              </div>
            </div>

            <div className="vault-action-row">
              <button className="vault-ghost" onClick={onBack}>
                Panoya Dön
              </button>
              <button
                className="vault-primary"
                onClick={openNow}
                disabled={!canOpen || opening || capsule.isOpened}
                title={
                  capsule.isOpened
                    ? "Kapsül zaten açıldı."
                    : canOpen
                    ? "Kapsülü aç."
                    : "Vadesi gelmedi."
                }
              >
                {opening
                  ? "Açılıyor..."
                  : capsule.isOpened
                  ? "Açıldı"
                  : "Kapsülü Aç"}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function MetaRow({ label, value }) {
  return (
    <div className="vault-meta-row">
      <div className="vault-muted vault-xs">{label}</div>
      <div className="vault-meta-value">{value || "—"}</div>
    </div>
  );
}

function fmt(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString();
}

async function safeMessage(res) {
  try {
    const data = await res.json();
    return data?.message || data?.error || null;
  } catch {
    return null;
  }
}
