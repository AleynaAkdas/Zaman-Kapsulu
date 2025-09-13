export default function Home({ palette, lang = "tr", onStart }) {
  return (
    <>
      <section className="hero">
        <div className="col first-section">
          <h1>
            {lang === "tr" ? "Zaman Kapsülü:" : "Time Capsule:"}{" "}
            <span className="muted">
              {lang === "tr"
                ? "Hatıranı Bugünden Mühürle"
                : "Seal Your Memory Today"}
            </span>
          </h1>
          <p className="sub">
            {lang === "tr"
              ? "Yazdıklarını, fotoğraflarını ve belgelerini seçtiğin tarihe kadar güvenle mühürle. Vadesi dolduğunda, bir mektupla kendine veya tek bir alıcıya aç."
              : "Seal your writings, photos, and documents until a chosen date. When the time comes, open it like a letter to yourself or a single recipient."}
          </p>
          <div className="row">
            <button className="primary" onClick={onStart}>
              {lang === "tr" ? "Kapsül Oluştur" : "Create Capsule"}
            </button>
            <a className="ghost" href="#how">
              {lang === "tr" ? "Nasıl çalışır?" : "How it works?"}
            </a>
          </div>
          <div className="note">
            {lang === "tr"
              ? "Mühürleme • Alıcı Seçimi • Geri sayım"
              : "Sealing • choosing a recipient • Countdown"}
          </div>
        </div>

        <div className="col">
          <div className="capsule">
            <div className="capsule-ring" />
            <div
              className="capsule-seal"
              title={lang === "tr" ? "Mühür" : "Seal"}
            />
          </div>
        </div>
      </section>

      <Features palette={palette} lang={lang} />
      <HowItWorks lang={lang} />
      <CTA palette={palette} lang={lang} onStart={onStart} />
    </>
  );
}

function Features({ palette, lang }) {
  const items = [
    {
      t: lang === "tr" ? "Çok Adımlı Sihirbaz" : "Multi-Step Wizard",
      d:
        lang === "tr"
          ? "Başlık, içerik, tarih – tek akış."
          : "Title, content, date – all in one flow.",
    },
    {
      t: lang === "tr" ? "Mühürleme" : "Sealing",
      d:
        lang === "tr"
          ? "Kapsül mühürlendiğinde geri sayım başlar."
          : "Countdown begins once capsule is sealed.",
    },
    {
      t: lang === "tr" ? "E-posta Bildirim" : "Email Notification",
      d:
        lang === "tr"
          ? "Vade dolunca alıcıya otomatik bildirim."
          : "Recipient gets notified when time is up.",
    },
  ];

  return (
    <section id="features" className="wrap grid4">
      {items.map((it, i) => (
        <div key={i} className="card">
          <div className="dot" />
          <h3>{it.t}</h3>
          <p className="muted">{it.d}</p>
        </div>
      ))}
    </section>
  );
}

function HowItWorks({ lang }) {
  const steps = [
    [
      "1",
      lang === "tr" ? "Yaz ve Topla" : "Write & Gather",
      lang === "tr"
        ? "Başlığını ve içeriğini yaz."
        : "Write your title and message.",
    ],
    [
      "2",
      lang === "tr" ? "Tarih Seç" : "Pick a Date",
      lang === "tr"
        ? "Açılacağı günü/saatı belirle."
        : "Choose when it will open.",
    ],
    [
      "3",
      lang === "tr" ? "Mühürle" : "Seal It",
      lang === "tr"
        ? "Kilitlenir, geri sayım başlar."
        : "It locks, countdown begins.",
    ],
    [
      "4",
      lang === "tr" ? "Aç & Hatırla" : "Open & Remember",
      lang === "tr"
        ? "Süre dolunca kapsül açılır."
        : "Capsule opens when time is up.",
    ],
  ];
  return (
    <section id="how" className="wrap">
      <div className="panel">
        <h2 className="flow">{lang === "tr" ? "Akış" : "Flow"}</h2>
        <div className="grid4 mt">
          {steps.map(([k, t, d]) => (
            <div key={k} className="card">
              <div className="muted">
                {lang === "tr" ? `Adım ${k}` : `Step ${k}`}
              </div>
              <div className="semi">{t}</div>
              <div className="muted">{d}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTA({ palette, lang, onStart }) {
  return (
    <section className="wrap center">
      <div className="panel center">
        <h3>
          {lang === "tr"
            ? "Hatıranı bugünden mühürle"
            : "Seal your memory today"}
        </h3>
        <p className="muted">
          {lang === "tr"
            ? "Kontrol sende. Kapsülünü seçtiğin tarihe kadar kilitle."
            : "You’re in control. Lock your capsule until the date you choose."}
        </p>
        <button className="primary mt" onClick={onStart}>
          {lang === "tr" ? "Kapsül Oluştur" : "Create Capsule"}
        </button>
      </div>
    </section>
  );
}
