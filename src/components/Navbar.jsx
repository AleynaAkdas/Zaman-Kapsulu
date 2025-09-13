import { useEffect, useRef, useState, useCallback } from "react";
import "../assets/navbar.css";

export default function Navbar({
  theme,
  lang,
  user,
  unreadCount = 0,
  onToggleTheme,
  onChangeLang,
  goDashboard,
  goAuth,
  onSignOut,
  goNotifications,
  goHome, // 🔹 yeni prop: Home yönlendirme
}) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);
  const btnRef = useRef(null);

  const closeDropdown = useCallback(() => setOpen(false), []);

  // 🔹 Kullanıcı bilgisi güvenli şekilde çek
  const userEmail = user?.email || user?.Email || user?.username || "";
  const isLoggedIn = Boolean(userEmail);
  const avatarChar = isLoggedIn ? userEmail[0].toUpperCase() : "U";

  useEffect(() => {
    const onClickOutside = (e) => {
      if (
        open &&
        panelRef.current &&
        !panelRef.current.contains(e.target) &&
        btnRef.current &&
        !btnRef.current.contains(e.target)
      ) {
        closeDropdown();
      }
    };
    const onEsc = (e) => e.key === "Escape" && closeDropdown();

    document.addEventListener("click", onClickOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("click", onClickOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open, closeDropdown]);

  return (
    <header className={`nav ${theme === "night" ? "theme-night" : "theme-day"}`}>
      <div className="nav__container">
        {/* 🔹 Marka: Home yönlendirme */}
        <div className="brand" onClick={goHome} role="button" tabIndex={0}>
          <div className="logo" aria-hidden="true" />
          <span className="brand__name">ZeitCapsule</span>
        </div>

        <div className="actions">
          {/* Bildirim ikonu */}
          <button className="iconbtn" onClick={goNotifications} title="Bildirimler">
            <i className="fa-solid fa-bell"></i>
            {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
          </button>

          {/* ☰ Menü butonu */}
          <button
            ref={btnRef}
            className="menu-btn ghost"
            aria-haspopup="true"
            aria-expanded={open}
            aria-controls="nav-dropdown"
            onClick={() => setOpen((v) => !v)}
          >
            <i className="fa-solid fa-bars"></i>
          </button>

          {/* Menü paneli */}
          <div
            id="nav-dropdown"
            ref={panelRef}
            className={`dropdown ${open ? "dropdown--open" : ""}`}
            role="menu"
            aria-label="Uygulama menüsü"
          >
            <div className="dropdown__section">
              {isLoggedIn ? (
                <div className="account">
                  <div className="avatar" aria-hidden="true">{avatarChar}</div>
                  <div className="account__meta">
                    <div className="xs muted">Oturum</div>
                    <div className="semi sm">{userEmail}</div>
                  </div>
                </div>
              ) : (
                <div className="muted xs">Misafir modundasın</div>
              )}
            </div>

            <div className="dropdown__divider" role="none" />

            {/* 🔹 Yeni Menü: Panom */}
            <button
              className="dropdown__item"
              role="menuitem"
              onClick={() => {
                goDashboard?.();
                closeDropdown();
              }}
            >
              {lang === "tr" ? "Panom" : "My Dashboard"}
            </button>

            <button
              className="dropdown__item"
              role="menuitem"
              onClick={() => {
                onToggleTheme?.();
                closeDropdown();
              }}
            >
              <i
                className={`fa-solid ${theme === "night" ? "fa-sun" : "fa-moon"}`}
                style={{ marginRight: "6px" }}
                aria-hidden="true"
              />
              {lang === "tr" ? "Tema" : "Theme"}: {theme === "night" ? "Gece" : "Gündüz"}
            </button>

            <div className="dropdown__item" role="none">
              <div className="xs muted">{lang === "tr" ? "Dil" : "Language"}</div>
              <div className="lang-switch">
                <button
                  className={`chip ${lang === "tr" ? "chip--active" : ""}`}
                  onClick={() => onChangeLang("tr")}
                  aria-pressed={lang === "tr"}
                >
                  TR
                </button>
                <button
                  className={`chip ${lang === "en" ? "chip--active" : ""}`}
                  onClick={() => onChangeLang("en")}
                  aria-pressed={lang === "en"}
                >
                  EN
                </button>
              </div>
            </div>

            <div className="dropdown__divider" role="none" />

            {isLoggedIn ? (
              <button className="dropdown__item" role="menuitem" onClick={onSignOut}>
                {lang === "tr" ? "Çıkış" : "Sign Out"}
              </button>
            ) : (
              <button className="dropdown__item" role="menuitem" onClick={goAuth}>
                {lang === "tr" ? "Giriş / Kayıt" : "Login / Signup"}
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
