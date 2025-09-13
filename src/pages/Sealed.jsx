import { useEffect, useMemo, useState } from "react";

export default function Sealed({
  palette,
  unLockAt,
  backToDashboard,
  capsule = null,
  goOpen,
}) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const targetTs = useMemo(() => {
    if (!unLockAt) return null;
    const ts = new Date(unLockAt).getTime();
    return Number.isNaN(ts) ? null : ts;
  }, [unLockAt]);

  const diff = useMemo(() => {
    if (!targetTs) return 0;
    return Math.max(targetTs - now, 0);
  }, [targetTs, now]);

  const countdown = useMemo(() => {
    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);
    return { d, h, m, s, ms: diff };
  }, [diff]);

  const fmt = (iso) => {
    if (!iso) return "—";
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString();
  };

  return (
    <section className="seal-wrap center">
      <div className="seal-panel center">
        <div className="seal-muted">Kapsül mühürlendi</div>
        <h2 className="seal-title">Geri Sayım</h2>

        {capsule ? (
          <div className="seal-meta-list">
            <MetaRow label="Başlık" value={capsule.title || "—"} />
            <MetaRow label="Hedef E-posta" value={capsule.targetEmail || "—"} />
            <MetaRow label="Oluşturma" value={fmt(capsule.createdAt)} />
            <MetaRow label="Mühürlenme" value={fmt(capsule.sealedAt)} />
            <MetaRow label="Açılma Tarihi" value={fmt(unLockAt)} />
          </div>
        ) : (
          <div className="seal-muted seal-xs seal-date">
            Açılma: {fmt(unLockAt)}
          </div>
        )}

        <div className="seal-counter">
          <CountBox label="Gün" value={countdown.d} />
          <CountBox label="Saat" value={countdown.h} />
          <CountBox label="Dakika" value={countdown.m} />
          <CountBox label="Saniye" value={countdown.s} />
        </div>

        {countdown.ms === 0 ? (
          <div className="seal-chip-ready">Açılabilir</div>
        ) : (
          <div className="seal-muted seal-xs seal-date">
            Açılma: {fmt(unLockAt)}
          </div>
        )}

        <div className="seal-actions">
          <button className="seal-ghost" onClick={backToDashboard}>
            Panoya Dön
          </button>
          {typeof goOpen === "function" && (
            <button
              className="seal-primary"
              onClick={goOpen}
              disabled={countdown.ms > 0}
              title={
                countdown.ms > 0
                  ? "Vadesi geldiğinde açabilirsin."
                  : "Kapsüle git"
              }
            >
              Kapsüle Git
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function MetaRow({ label, value }) {
  return (
    <div className="seal-meta-row">
      <div className="seal-muted seal-xs">{label}</div>
      <div className="seal-value">{value || "—"}</div>
    </div>
  );
}

function CountBox({ label, value }) {
  return (
    <div className="seal-count-box">
      <div className="seal-count-value">{value}</div>
      <div className="seal-count-label">{label}</div>
    </div>
  );
}
