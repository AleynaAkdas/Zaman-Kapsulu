import { useState } from "react";

const API_BASE =
  import.meta.env?.VITE_API_BASE || "https://backend-vhlo.onrender.com/api";

export default function Auth({
  palette,
  onDone = () => {},
  onSuccess = () => {},
}) {
  const [mode, setMode] = useState("login");
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s).trim());
  const canSubmit = isEmail(email) && pw.length >= 8 && !loading;
  const canVerify = code.trim().length >= 4 && !loading;

  const submit = async () => {
    if (!canSubmit) return;
    setLoading(true);
    setErr("");
    try {
      const endpoint = mode === "signup" ? "signup" : "login";
      const res = await fetch(`${API_BASE}/Auth/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password: pw,
        }),
      });

      const data = await safeJson(res);

      if (!res.ok) {
        let msg = data?.message || "İşlem başarısız.";

        // 🔹 Spesifik hata mesajları
        if (msg.toLowerCase().includes("not found")) {
          msg = "Bu e-posta adresiyle kayıtlı kullanıcı bulunamadı.";
        } else if (msg.toLowerCase().includes("invalid password")) {
          msg = "Şifre hatalı. Lütfen tekrar deneyin.";
        } else if (msg.toLowerCase().includes("already exists")) {
          msg = "Bu e-posta adresi zaten kayıtlı.";
        } else if (msg.toLowerCase().includes("invalid email")) {
          msg = "Geçerli bir e-posta adresi giriniz.";
        }

        throw new Error(msg);
      }

      if (mode === "login") {
        localStorage.setItem("token", data.accessToken);
        const uRes = await fetch(`${API_BASE}/Users/me`, {
          headers: { Authorization: `Bearer ${data.accessToken}` },
        });
        if (uRes.ok) {
          const u = await uRes.json();
          onSuccess(u);
        }
        onDone();
      } else {
        setStep(2);
      }
    } catch (e) {
      setErr(e.message || "Hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const verifyCode = async () => {
    if (!canVerify) return;
    setLoading(true);
    setErr("");
    try {
      const res = await fetch(`${API_BASE}/Auth/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          code: code.trim(),
        }),
      });

      const data = await safeJson(res);

      if (!res.ok) {
        let msg = data?.message || "Doğrulama başarısız.";

        if (msg.toLowerCase().includes("invalid code")) {
          msg = "Doğrulama kodu hatalı.";
        } else if (msg.toLowerCase().includes("expired")) {
          msg = "Doğrulama kodunun süresi dolmuş.";
        }

        throw new Error(msg);
      }

      setStep(1);
      setMode("login");
      setCode("");
    } catch (e) {
      setErr(e.message || "Kod doğrulanamadı.");
    } finally {
      setLoading(false);
    }
  };

  const onKey = (e) => {
    if (e.key === "Enter") {
      if (step === 1 && canSubmit) submit();
      if (step === 2 && canVerify) verifyCode();
    }
  };

  return (
    <section className="auth-wrap center">
      <div className="auth-panel center">
        <h2 className="auth-title">
          {step === 1
            ? mode === "signup"
              ? "Kayıt Ol"
              : "Giriş Yap"
            : "Doğrulama"}
        </h2>

        {step === 1 && (
          <div className="auth-grid2 auth-mt">
            <div>
              <label className="auth-label" htmlFor="email">
                E-posta
              </label>
              <input
                id="email"
                className="auth-input"
                type="email"
                inputMode="email"
                placeholder="eposta@ornek.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={onKey}
              />
              {!email || isEmail(email) ? null : (
                <div className="auth-muted auth-xs">
                  Geçerli bir e-posta gir.
                </div>
              )}
            </div>

            <div>
              <label className="auth-label" htmlFor="pw">
                Şifre
              </label>
              <input
                id="pw"
                className="auth-input"
                type="password"
                placeholder="••••••••"
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                onKeyDown={onKey}
              />
              {pw.length === 0 || pw.length >= 8 ? null : (
                <div className="auth-muted auth-xs">
                  En az 8 karakter olmalı.
                </div>
              )}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="auth-mt">
            <label className="auth-label" htmlFor="code">
              Doğrulama Kodu
            </label>
            <input
              id="code"
              className="auth-input"
              type="text"
              placeholder="123456"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={onKey}
            />
            {code.trim().length >= 4 ? null : (
              <div className="auth-muted auth-xs">En az 4 karakter gir.</div>
            )}
          </div>
        )}

        {err && <div className="auth-error">{err}</div>}

        <div className="auth-navrow">
          <button className="auth-ghost" onClick={onDone} disabled={loading}>
            Vazgeç
          </button>
          <div className="auth-row">
            {step === 1 ? (
              <>
                <button
                  className="auth-solid"
                  onClick={submit}
                  disabled={!canSubmit}
                >
                  {loading
                    ? "Gönderiliyor..."
                    : mode === "signup"
                    ? "Kayıt Ol"
                    : "Giriş Yap"}
                </button>
                <button
                  className="auth-txtbtn"
                  onClick={() => {
                    setMode(mode === "signup" ? "login" : "signup");
                    setErr("");
                  }}
                  disabled={loading}
                >
                  {mode === "signup"
                    ? "Hesabın var mı? Giriş yap"
                    : "Hesabın yok mu? Kayıt ol"}
                </button>
              </>
            ) : (
              <button
                className="auth-solid"
                onClick={verifyCode}
                disabled={!canVerify}
              >
                {loading ? "Doğrulanıyor..." : "Kodu Doğrula"}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

async function safeJson(res) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}
