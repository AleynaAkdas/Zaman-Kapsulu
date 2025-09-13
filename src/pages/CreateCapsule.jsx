import { useState } from "react";

export default function CreateCapsule({ onCancel, onSeal }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    title: "",
    content: "",
    unLockAt: "",
    targetEmails: [],
    confirmSeal: false,
  });
  const [error, setError] = useState("");

  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleNext = () => {
    if (step === 1 && (!form.title.trim() || !form.content.trim())) {
      setError("Lütfen başlık ve mesaj alanlarını doldurun.");
      return;
    }

    if (step === 2) {
      if (!form.unLockAt.trim() || form.targetEmails.length === 0) {
        setError("Lütfen tarih ve en az bir alıcı girin.");
        return;
      }
      const selected = new Date(form.unLockAt).getTime();
      const now = Date.now();
      if (selected < now) {
        setError("Geçmiş bir tarih seçilemez.");
        return;
      }
      for (let mail of form.targetEmails) {
        if (!isValidEmail(mail)) {
          setError(`Geçersiz e-posta: ${mail}`);
          return;
        }
      }
    }

    setError("");
    setStep((s) => s + 1);
  };

  const handleBack = () => {
    setError("");
    setStep((s) => Math.max(1, s - 1));
  };

  const handleCancel = () => {
    setStep(1);
    setForm({
      title: "",
      content: "",
      unLockAt: "",
      targetEmails: [],
      confirmSeal: false,
    });
    setError("");
    if (onCancel) onCancel();
  };

  const handleSeal = () => {
    console.log("Kapsül mühürlendi:", form);
    alert("Kapsül mühürlendi 🎉");
    if (onSeal) onSeal();
  };

  return (
    <section className="capsule-wrap">
      <div className="capsule-panel">
        <div className="capsule-panel-head">
          <h2>Yeni Kapsül</h2>
          <span className="capsule-hint">
            Mesajını yaz, tarihi seç, mühürle.
          </span>
        </div>

        <Stepper step={step} />
        {step === 1 && <StepBasics form={form} setForm={setForm} />}
        {step === 2 && <StepSchedule form={form} setForm={setForm} />}
        {step === 3 && <StepPreview form={form} />}

        <div className="capsule-navrow">
          <button className="capsule-ghost" onClick={handleCancel}>
            Vazgeç
          </button>
          <div className="capsule-row">
            <button
              className="capsule-ghost"
              disabled={step === 1}
              onClick={handleBack}
            >
              Geri
            </button>
            {step < 3 ? (
              <button className="capsule-solid" onClick={handleNext}>
                İleri
              </button>
            ) : (
              <button className="capsule-primary" onClick={handleSeal}>
                Mühürle
              </button>
            )}
          </div>
        </div>

        {error && <div className="capsule-error capsule-mt">{error}</div>}
      </div>
    </section>
  );
}

function Stepper({ step }) {
  const items = ["Temel Bilgiler", "Tarih & Alıcı", "Önizleme"];
  return (
    <div className="capsule-stepper">
      {items.map((t, i) => (
        <div
          key={t}
          className={`capsule-chip ${
            step === i + 1 ? "capsule-chip-active" : ""
          }`}
        >
          {i + 1}. {t}
        </div>
      ))}
    </div>
  );
}

function StepBasics({ form, setForm }) {
  const ghostTitle = "Örn. 2026'daki Bana Mektup";
  const ghostMsg =
    "Gelecekteki sizden bir not:\nBugünün yorgunluğunu unutma; en parlak yıldız, en karanlık gökten doğar.";

  return (
    <div className="capsule-grid2 capsule-mt">
      <div>
        <label className="capsule-label">Kapsül Başlığı</label>
        <GhostInput
          value={form.title}
          onChange={(v) => setForm((f) => ({ ...f, title: v }))}
          ghost={ghostTitle}
        />

        <label className="capsule-label capsule-mt">Mesaj</label>
        <GhostTextarea
          value={form.content}
          onChange={(v) => setForm((f) => ({ ...f, content: v }))}
          ghost={ghostMsg}
        />
      </div>

      <div className="capsule-card">
        <div className="capsule-muted">İpucu</div>
        <div className="capsule-muted capsule-sm">
          Kapsül, mühürlenene kadar taslak olarak kalır.
        </div>
        <label className="capsule-row capsule-mt">
          <input
            type="checkbox"
            checked={form.confirmSeal}
            onChange={(e) =>
              setForm((f) => ({ ...f, confirmSeal: e.target.checked }))
            }
          />
          <span>Kapsülü mühürle</span>
        </label>
      </div>
    </div>
  );
}

function StepSchedule({ form, setForm }) {
  return (
    <div className="capsule-grid2 capsule-mt">
      <div>
        <label className="capsule-label">Açılma Tarihi</label>
        <input
          type="datetime-local"
          className="capsule-input"
          value={form.unLockAt}
          min={new Date().toISOString().slice(0, 16)}
          onChange={(e) => setForm((f) => ({ ...f, unLockAt: e.target.value }))}
        />
      </div>

      <div>
        <label className="capsule-label">Alıcılar (E-posta)</label>
        <input
          className="capsule-input"
          value={form.targetEmails.join(", ")}
          onChange={(e) =>
            setForm((f) => ({
              ...f,
              targetEmails: e.target.value
                .split(",")
                .map((s) => s.trim())
                .filter((s) => s.length > 0),
            }))
          }
          placeholder="alici1@ornek.com, alici2@ornek.com"
        />
        <div className="capsule-muted capsule-xs capsule-mt">
          Vade dolunca tüm alıcılara “Kapsülün hazır” e-postası gidecek.
        </div>
      </div>
    </div>
  );
}

function StepPreview({ form }) {
  return (
    <div className="capsule-grid2 capsule-mt">
      <div className="capsule-card">
        <div className="capsule-preview-scroll">
          <div className="capsule-muted capsule-xs">Başlık</div>
          <div className="capsule-semi">{form.title || "—"}</div>

          <div className="capsule-muted capsule-xs capsule-mt">Mesaj</div>
          <div className="capsule-sm capsule-pre">{form.content || "—"}</div>

          <div className="capsule-muted capsule-xs capsule-mt">Açılma</div>
          <div className="capsule-sm">
            {new Date(form.unLockAt).toLocaleString()}
          </div>

          <div className="capsule-muted capsule-xs capsule-mt">Alıcılar</div>
          <div className="capsule-sm">
            {form.targetEmails.length > 0 ? form.targetEmails.join(", ") : "—"}
          </div>

          <div className="capsule-muted capsule-xs capsule-mt">Mühürlü</div>
          <div className="capsule-sm">
            {form.confirmSeal ? "Evet" : "Hayır"}
          </div>
        </div>
      </div>
    </div>
  );
}

function GhostInput({ value, onChange, ghost }) {
  const [focus, setFocus] = useState(false);
  const empty = !value?.trim()?.length;

  return (
    <div className="capsule-wm-wrap capsule-wm--ghost">
      {empty && !focus && <div className="capsule-ghost-ph">{ghost}</div>}
      <input
        className="capsule-input capsule-input--wm"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
      />
    </div>
  );
}

function GhostTextarea({ value, onChange, ghost, ...rest }) {
  const [focus, setFocus] = useState(false);
  const empty = !value?.trim()?.length;

  return (
    <div className="capsule-wm-wrap capsule-wm--ghost">
      {empty && !focus && <div className="capsule-ghost-ph">{ghost}</div>}
      <textarea
        rows={6}
        className="capsule-input capsule-input--wm"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        placeholder=""
        {...rest}
      />
    </div>
  );
}
