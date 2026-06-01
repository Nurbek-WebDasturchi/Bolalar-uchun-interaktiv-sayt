import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  Award,
  Check,
  ChevronRight,
  Chrome,
  CircleUserRound,
  Lock,
  LogOut,
  Medal,
  Palette,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  UserPlus,
  X
} from "lucide-react";
import { avatars, colors, levels } from "./data";
import { getCurrentUser, logout, read, saveUser, write } from "./storage";
import "./styles.css";

const makeUser = ({ name, username, password = "", avatar = avatars[0], provider = "password" }) => ({
  username,
  password: password ? btoa(password) : "",
  name,
  avatar,
  provider,
  points: 0,
  completedLevels: [],
  rewards: [],
  mistakes: 0,
  createdAt: Date.now()
});

function playGameSound(type) {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  const context = window.colorlandAudio || new AudioContext();
  window.colorlandAudio = context;
  if (context.state === "suspended") context.resume();

  const patterns = {
    right: [
      [523.25, 0, 0.09],
      [659.25, 0.08, 0.1],
      [783.99, 0.16, 0.12]
    ],
    wrong: [
      [246.94, 0, 0.12],
      [196, 0.11, 0.16]
    ],
    win: [
      [523.25, 0, 0.1],
      [659.25, 0.09, 0.1],
      [783.99, 0.18, 0.13],
      [1046.5, 0.31, 0.18]
    ]
  };

  const volume = type === "wrong" ? 0.08 : 0.11;
  patterns[type].forEach(([frequency, delay, duration]) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type === "wrong" ? "triangle" : "sine";
    oscillator.frequency.setValueAtTime(frequency, context.currentTime + delay);
    gain.gain.setValueAtTime(0.0001, context.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(volume, context.currentTime + delay + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + delay + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(context.currentTime + delay);
    oscillator.stop(context.currentTime + delay + duration + 0.02);
  });
}

function App() {
  const [user, setUser] = useState(() => getCurrentUser());
  const [view, setView] = useState(user ? "home" : "auth");
  const [toast, setToast] = useState("");
  const [activeLevel, setActiveLevel] = useState(null);

  const notify = (message) => {
    setToast(message);
    window.clearTimeout(window.colorlandToast);
    window.colorlandToast = window.setTimeout(() => setToast(""), 2200);
  };

  const syncUser = (nextUser) => {
    saveUser(nextUser);
    setUser(nextUser);
  };

  const handleLogout = () => {
    logout();
    setUser(null);
    setView("auth");
  };

  if (!user) {
    return (
      <>
        <AuthScreen
          onAuth={(nextUser) => {
            syncUser(nextUser);
            setView("home");
          }}
          notify={notify}
        />
        <Toast message={toast} />
      </>
    );
  }

  return (
    <div className="app-shell">
      <Header user={user} view={view} setView={setView} onLogout={handleLogout} />
      <main>
        {view === "home" ? (
          <Home user={user} setActiveLevel={setActiveLevel} notify={notify} />
        ) : (
          <Profile user={user} syncUser={syncUser} setView={setView} />
        )}
      </main>
      {activeLevel && (
        <GameModal
          level={activeLevel}
          user={user}
          onClose={() => setActiveLevel(null)}
          onComplete={(nextUser) => {
            syncUser(nextUser);
            notify("Zo'r! Yangi sovg'a qo'shildi.");
          }}
        />
      )}
      <Toast message={toast} />
    </div>
  );
}

function AuthScreen({ onAuth, notify }) {
  const [mode, setMode] = useState("register");
  const [avatar, setAvatar] = useState(avatars[0]);

  const submit = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const username = String(form.get("username") || "").trim().toLowerCase();
    const password = String(form.get("password") || "");
    const users = read("users", {});

    if (mode === "login") {
      const found = users[username];
      if (!found || found.password !== btoa(password)) {
        notify("Login yoki parol mos kelmadi.");
        return;
      }
      write("current_user", username);
      onAuth(found);
      return;
    }

    if (!name || username.length < 3 || password.length < 4) {
      notify("Ism, login va kamida 4 belgili parol kiriting.");
      return;
    }
    if (users[username]) {
      notify("Bu login band. Boshqasini tanlang.");
      return;
    }
    onAuth(makeUser({ name, username, password, avatar }));
  };

  const continueWithGoogle = () => {
    const id = `google_${Date.now()}`;
    onAuth(makeUser({ name: "Kichik rassom", username: id, avatar: "Quyosh", provider: "google" }));
  };

  return (
    <main className="auth-layout">
      <section className="brand-panel" aria-label="ColorLand">
        <div className="paint-rail" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="brand-mark">
          <Palette size={34} />
        </div>
        <p className="eyebrow">ColorLand</p>
        <h1>Ranglarni o'yin orqali o'rganish</h1>
        <p>
          Bolalar uchun katta tugmalar, tushunarli topshiriqlar va ota-onalar ko'ra oladigan sodda progress.
        </p>
        <div className="trust-row">
          <span><ShieldCheck size={18} /> Reklamasiz</span>
          <span><Star size={18} /> Oson</span>
          <span><Award size={18} /> Sovg'ali</span>
        </div>
      </section>

      <section className="auth-card" aria-label="Kirish">
        <div className="auth-tabs">
          <button className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>
            <UserPlus size={18} /> Ro'yxatdan o'tish
          </button>
          <button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>
            <CircleUserRound size={18} /> Kirish
          </button>
        </div>

        <form onSubmit={submit} className="auth-form">
          {mode === "register" && (
            <label>
              Bolaning ismi
              <input name="name" placeholder="Masalan: Madina" autoComplete="given-name" />
            </label>
          )}
          <label>
            Login
            <input name="username" placeholder="oddiy_login" autoComplete="username" required />
          </label>
          <label>
            Parol
            <input name="password" type="password" placeholder="kamida 4 belgi" autoComplete="current-password" required />
          </label>

          {mode === "register" && (
            <div className="avatar-field">
              <span>Avatar</span>
              <div className="avatar-grid">
                {avatars.map((item) => (
                  <button
                    type="button"
                    key={item}
                    className={avatar === item ? "selected" : ""}
                    onClick={() => setAvatar(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button className="primary-action" type="submit">
            {mode === "register" ? "Boshlash" : "Kirish"} <ChevronRight size={20} />
          </button>
        </form>

        <div className="divider"><span>yoki</span></div>
        <button className="google-action" onClick={continueWithGoogle}>
          <Chrome size={19} /> Google orqali davom etish
        </button>
      </section>
    </main>
  );
}

function Header({ user, view, setView, onLogout }) {
  return (
    <header className="topbar">
      <button className="logo-button" onClick={() => setView("home")}>
        <span className="logo-icon"><Palette size={25} /></span>
        <span>ColorLand</span>
      </button>
      <nav>
        <button className={view === "home" ? "active" : ""} onClick={() => setView("home")}>O'yinlar</button>
        <button className={view === "profile" ? "active" : ""} onClick={() => setView("profile")}>Profil</button>
        <button className="avatar-pill" onClick={() => setView("profile")}>{user.avatar}</button>
        <button className="icon-button" onClick={onLogout} aria-label="Chiqish"><LogOut size={20} /></button>
      </nav>
    </header>
  );
}

function Home({ user, setActiveLevel, notify }) {
  const completed = user.completedLevels || [];

  return (
    <section className="page">
      <div className="welcome-band">
        <div>
          <p className="eyebrow">Salom, {user.name}</p>
          <h2>Bugun qaysi rangni topamiz?</h2>
          <p>Har bir savolda rang nomini ko'rib, mos rangli katta tugmani bosing.</p>
        </div>
        <div className="kid-helper" aria-hidden="true">
          <span>Rang</span>
          <strong>do'sti</strong>
        </div>
        <div className="mini-stats">
          <Stat icon={<Star />} value={user.points || 0} label="ball" />
          <Stat icon={<Trophy />} value={`${completed.length}/${levels.length}`} label="daraja" />
          <Stat icon={<Medal />} value={(user.rewards || []).length} label="sovg'a" />
        </div>
      </div>

      <div className="section-heading">
        <h3>Darajalar</h3>
        <span>Kichik qadamlar bilan</span>
      </div>

      <div className="level-grid">
        {levels.map((level) => {
          const locked = level.id > 1 && !completed.includes(level.id - 1);
          const done = completed.includes(level.id);
          return (
            <button
              key={level.id}
              className={`level-card ${done ? "done" : ""} ${locked ? "locked" : ""}`}
              onClick={() => locked ? notify("Avval oldingi darajani tugating.") : setActiveLevel(level)}
            >
              <span className="level-status">{done ? <Check /> : locked ? <Lock /> : <Play />}</span>
              <ColorDots keysList={level.colors.slice(0, 5)} />
              <strong>{level.title}</strong>
              <small>{level.subtitle}</small>
              <span className="level-meta">{level.questions} savol</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function Stat({ icon, value, label }) {
  return (
    <div className="stat-box">
      {icon}
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

function ColorDots({ keysList }) {
  return (
    <div className="color-dots">
      {keysList.map((key) => (
        <span key={key} style={{ background: colors[key].hex, borderColor: colors[key].border || colors[key].hex }} />
      ))}
    </div>
  );
}

function GameModal({ level, user, onClose, onComplete }) {
  const questions = useMemo(() => buildQuestions(level), [level]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const question = questions[index];
  const correct = colors[question.correct];

  const choose = (key) => {
    if (feedback) return;
    setFeedback({ type: "selected", key });

    if (key !== question.correct) {
      window.setTimeout(() => {
        playGameSound("wrong");
        setFeedback({ type: "wrong", key });
        window.setTimeout(() => setFeedback(null), 720);
      }, 120);
      return;
    }

    const nextScore = score + 10;
    window.setTimeout(() => {
      playGameSound("right");
      setFeedback({ type: "right", key });
    }, 120);
    window.setTimeout(() => {
      if (index + 1 === questions.length) {
        const completedLevels = Array.from(new Set([...(user.completedLevels || []), level.id]));
        const rewards = Array.from(new Set([...(user.rewards || []), level.reward]));
        playGameSound("win");
        onComplete({ ...user, points: (user.points || 0) + nextScore, completedLevels, rewards });
      } else {
        setScore(nextScore);
        setIndex(index + 1);
        setFeedback(null);
      }
    }, 650);
  };

  const won = feedback?.type === "right" && index + 1 === questions.length;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <section className="game-card">
        {won ? (
          <WinView level={level} score={score + 10} onClose={onClose} />
        ) : (
          <>
            <div className="game-top">
              <button className="icon-button" onClick={onClose} aria-label="Ortga"><ArrowLeft size={20} /></button>
              <div>
                <strong>{level.title}</strong>
                <span>{index + 1} / {questions.length}</span>
              </div>
              <button className="icon-button" onClick={onClose} aria-label="Yopish"><X size={20} /></button>
            </div>

            <div className="question-panel">
              <span>{correct.object}</span>
              <h2>{correct.name}</h2>
              <p>Shu rangni tanlang</p>
            </div>

            <div className="answer-grid">
              {question.options.map((key) => {
                const item = colors[key];
                const state = feedback?.key === key ? feedback.type : "";
                return (
                  <button
                    key={key}
                    className={`answer ${state}`}
                    onClick={() => choose(key)}
                    style={{ background: item.hex, borderColor: item.border || item.hex }}
                    aria-label={item.name}
                  >
                    {state === "right" && <Check size={34} />}
                    {state === "wrong" && <X size={34} />}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function WinView({ level, score, onClose }) {
  return (
    <div className="win-view">
      <div className="win-badge"><Sparkles size={40} /></div>
      <h2>Ajoyib!</h2>
      <p>{level.reward} sovg'asi ochildi. Siz {score} ball oldingiz.</p>
      <button className="primary-action" onClick={onClose}>Davom etish <ChevronRight size={20} /></button>
    </div>
  );
}

function buildQuestions(level) {
  return Array.from({ length: level.questions }, () => {
    const correct = level.colors[Math.floor(Math.random() * level.colors.length)];
    const options = new Set([correct]);
    while (options.size < Math.min(4, Object.keys(colors).length)) {
      const pool = Object.keys(colors);
      options.add(pool[Math.floor(Math.random() * pool.length)]);
    }
    return { correct, options: [...options].sort(() => Math.random() - 0.5) };
  });
}

function Profile({ user, syncUser, setView }) {
  const completed = user.completedLevels || [];
  const rewards = user.rewards || [];

  const reset = () => {
    syncUser({ ...user, points: 0, completedLevels: [], rewards: [] });
  };

  return (
    <section className="page profile-page">
      <div className="profile-hero">
        <div className="profile-avatar">{user.avatar}</div>
        <div>
          <p className="eyebrow">Profil</p>
          <h2>{user.name}</h2>
          <p>@{user.username}</p>
        </div>
      </div>

      <div className="profile-grid">
        <Stat icon={<Star />} value={user.points || 0} label="jami ball" />
        <Stat icon={<Trophy />} value={`${completed.length}/${levels.length}`} label="tugagan" />
        <Stat icon={<Award />} value={rewards.length} label="sovg'a" />
      </div>

      <section className="plain-section">
        <div className="section-heading">
          <h3>Sovg'alar</h3>
          <span>O'yinlardan yig'iladi</span>
        </div>
        {rewards.length ? (
          <div className="reward-list">
            {rewards.map((reward) => <span key={reward}>{reward}</span>)}
          </div>
        ) : (
          <button className="empty-action" onClick={() => setView("home")}>Hali sovg'a yo'q. Birinchi o'yinni boshlash</button>
        )}
      </section>

      <section className="plain-section">
        <div className="section-heading">
          <h3>Ota-ona uchun</h3>
          <span>Progress qisqacha</span>
        </div>
        <div className="progress-list">
          {levels.map((level) => (
            <div key={level.id}>
              <span>{level.title}</span>
              <strong>{completed.includes(level.id) ? "Tugagan" : "Kutilmoqda"}</strong>
            </div>
          ))}
        </div>
      </section>

      <button className="secondary-action" onClick={reset}><RotateCcw size={18} /> Progressni tozalash</button>
    </section>
  );
}

function Toast({ message }) {
  return message ? <div className="toast">{message}</div> : null;
}

createRoot(document.getElementById("root")).render(<App />);
