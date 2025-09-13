import { useEffect, useMemo, useState } from "react";
import "./App.css";

import Navbar from "./components/Navbar";
import "./assets/navbar.css";

import Home from "./pages/Home";
import "./pages/Home.css";

import Auth from "./pages/Auth";
import "./pages/Auth.css";

import CreateCapsule from "./pages/CreateCapsule";
import "./pages/CreateCapsule.css";

import Sealed from "./pages/Sealed";
import "./pages/Sealed.css";

import Dashboard from "./pages/Dashboard";
import "./pages/Dashboard.css";

import OpenCapsule from "./pages/OpenCapsule";
import "./pages/OpenCapsule.css";

import Notifications from "./pages/Notifications";
import "./pages/Notifications.css";

const API_BASE =
  import.meta.env?.VITE_API_BASE || "https://backend-vhlo.onrender.com/api";

export default function App() {
  const [route, setRoute] = useState("home");
  const [step, setStep] = useState(1);
  const [theme, setTheme] = useState("night");
  const [lang, setLang] = useState("tr");
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  const [form, setForm] = useState({
    id: null,
    title: "",
    content: "",
    targetUserId: null,
    targetEmail: "",
    unLockAt: "2026-01-01T09:00",
    confirmSeal: false,
  });

  // Kullanıcıyı token üzerinden getir
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoadingUser(false);
      return;
    }

    fetch(`${API_BASE}/Users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((u) => {
        if (u) setUser(u);
      })
      .catch(() => {
        setUser(null);
        localStorage.removeItem("token");
      })
      .finally(() => setLoadingUser(false));
  }, []);

  // Okunmamış bildirimleri getir
  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;
        const res = await fetch(`${API_BASE}/Notifications/unread-Count`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setUnreadCount(data.count || 0);
        }
      } catch {
        // sessiz geç
      }
    };
    fetchUnread();
  }, [route]);

  const signOut = () => {
    localStorage.removeItem("token");
    setUser(null);
    setRoute("home");
  };

  const resetForm = () =>
    setForm({
      id: null,
      title: "",
      content: "",
      targetUserId: null,
      targetEmail: "",
      unLockAt: "2026-01-01T09:00",
      confirmSeal: false,
    });

  const palette = useMemo(
    () =>
      theme === "night"
        ? {
            bg: "bg-night",
            accent1: "#7c3aed",
            accent2: "#ec4899",
            card: "card-night",
          }
        : {
            bg: "bg-day",
            accent1: "#0ea5e9",
            accent2: "#6366f1",
            card: "card-day",
          },
    [theme]
  );

  const countdown = useMemo(() => {
    const t = new Date(form.unLockAt).getTime();
    const diff = Math.max(t - Date.now(), 0);
    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);
    return { d, h, m, s };
  }, [form.unLockAt, route]);

  const rootClass =
    "app " +
    (theme === "day" ? "theme-day" : "theme-night") +
    (route === "open" ? " tech" : "") +
    " " +
    palette.bg;

  return (
    <div className={rootClass}>
      <Navbar
        theme={theme}
        lang={lang}
        user={user}
        unreadCount={unreadCount}
        onToggleTheme={() => setTheme(theme === "night" ? "day" : "night")}
        onChangeLang={(next) => setLang(next)}
        goDashboard={() => setRoute("dashboard")}
        goHome={() => setRoute("home")}
        goAuth={() => setRoute("auth")}
        onSignOut={signOut}
        goNotifications={() => setRoute("notifications")}
      />

      {!loadingUser && route === "home" && (
        <Home
          palette={palette}
          lang={lang}
          onStart={() => {
            resetForm();
            setRoute("create");
            setStep(1);
          }}
        />
      )}

      {!loadingUser && route === "auth" && (
        <Auth
          palette={palette}
          lang={lang}
          onDone={() => setRoute("home")}
          onSuccess={(u) => {
            setUser(u);
            setRoute("dashboard");
          }}
        />
      )}

      {!loadingUser && route === "create" && (
        <CreateCapsule
          palette={palette}
          lang={lang}
          step={step}
          setStep={setStep}
          form={form}
          setForm={setForm}
          onCancel={() => setRoute("home")}
          onSeal={() => setRoute("home")}
          user={user}
        />
      )}

      {!loadingUser && route === "sealed" && (
        <Sealed
          palette={palette}
          lang={lang}
          countdown={countdown}
          unlockAt={form.unLockAt}
          backToDashboard={() => setRoute("dashboard")}
        />
      )}

      {!loadingUser && route === "dashboard" && (
        <Dashboard
          palette={palette}
          lang={lang}
          onCreate={() => {
            resetForm();
            setRoute("create");
            setStep(1);
          }}
          onOpen={() => setRoute("open")}
        />
      )}

      {!loadingUser && route === "open" && (
        <OpenCapsule
          palette={palette}
          lang={lang}
          onBack={() => setRoute("dashboard")}
        />
      )}

      {!loadingUser && route === "notifications" && (
        <Notifications
          palette={palette}
          lang={lang}
          onBack={() => setRoute("dashboard")}
          setUnreadCount={setUnreadCount}
        />
      )}
    </div>
  );
}
