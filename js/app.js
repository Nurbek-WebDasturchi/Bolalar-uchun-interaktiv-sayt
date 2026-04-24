/* ===== app.js — Utilities, i18n, Storage ===== */

// ─── i18n ─────────────────────────────────────────────
const TRANSLATIONS = {
  uz: {
    // Nav
    nav_dashboard: "O'yinlar",
    nav_profile: "Profil",
    nav_logout: "Chiqish",
    // Auth
    login_title: "Xush kelibsiz!",
    login_subtitle: "O'ynashni boshlash uchun kiring",
    label_username: "Foydalanuvchi nomi",
    label_password: "Parol",
    label_name: "Ismingiz",
    label_avatar: "Avatarni tanlang",
    placeholder_username: "username kiriting",
    placeholder_password: "parol kiriting",
    placeholder_name: "ismingizni kiriting",
    btn_login: "Kirish",
    btn_register: "Ro'yxatdan o'tish",
    login_switch: "Hisobingiz yo'qmi?",
    login_switch_link: "Ro'yxatdan o'ting",
    register_switch: "Hisobingiz bormi?",
    register_switch_link: "Kiring",
    // Dashboard
    welcome_msg: "Salom",
    welcome_sub: "Bugun yangi rang o'rganaylik! 🎨",
    stat_points: "Ball",
    stat_level: "Daraja",
    stat_rewards: "Sovg'alar",
    levels_title: "Darajalar",
    rewards_title: "Oxirgi sovg'alar",
    no_rewards: "Hali sovg'a yo'q. O'ynab oling! 🎮",
    level_locked: "Qulfli",
    level_completed: "Bajarildi",
    level_active: "Boshlash",
    // Game
    game_question: "Qaysi rang",
    game_correct: "To'g'ri! Zo'r! ⭐",
    game_wrong: "Qayta urinib ko'ring!",
    game_progress: "Savol",
    game_score: "Ball",
    // Win
    win_title: "Ajoyib!",
    win_reward_msg: "Siz sovg'a oldingiz!",
    win_points_earned: "ball oldingiz!",
    btn_next_level: "Keyingi daraja",
    btn_play_again: "Qayta o'ynash",
    btn_home: "Bosh sahifa",
    btn_close: "Yopish",
    // Profile
    profile_title: "Mening profilim",
    collection_title: "Mening kolleksiyam",
    history_title: "Daraja tarixi",
    stat_total_points: "Jami ball",
    stat_completed: "Bajarilgan",
    stat_rank: "Daraja",
    rank_beginner: "Boshlang'ich",
    rank_intermediate: "O'rta",
    rank_pro: "Professional",
    rank_master: "Usta",
    // Colors
    red: "Qizil",
    orange: "To'q sariq",
    yellow: "Sariq",
    green: "Yashil",
    blue: "Ko'k",
    purple: "Binafsha",
    pink: "Pushti",
    white: "Oq",
    black: "Qora",
    brown: "Jigarrang",
    gray: "Kulrang",
    cyan: "Moviy",
  },
  ru: {
    nav_dashboard: "Игры",
    nav_profile: "Профиль",
    nav_logout: "Выйти",
    login_title: "Добро пожаловать!",
    login_subtitle: "Войдите, чтобы начать игру",
    label_username: "Имя пользователя",
    label_password: "Пароль",
    label_name: "Ваше имя",
    label_avatar: "Выберите аватар",
    placeholder_username: "введите username",
    placeholder_password: "введите пароль",
    placeholder_name: "введите ваше имя",
    btn_login: "Войти",
    btn_register: "Зарегистрироваться",
    login_switch: "Нет аккаунта?",
    login_switch_link: "Зарегистрируйтесь",
    register_switch: "Уже есть аккаунт?",
    register_switch_link: "Войти",
    welcome_msg: "Привет",
    welcome_sub: "Сегодня учим новые цвета! 🎨",
    stat_points: "Очки",
    stat_level: "Уровень",
    stat_rewards: "Награды",
    levels_title: "Уровни",
    rewards_title: "Последние награды",
    no_rewards: "Наград пока нет. Играй! 🎮",
    level_locked: "Закрыто",
    level_completed: "Пройдено",
    level_active: "Начать",
    game_question: "Какой цвет",
    game_correct: "Правильно! Отлично! ⭐",
    game_wrong: "Попробуй ещё раз!",
    game_progress: "Вопрос",
    game_score: "Очки",
    win_title: "Великолепно!",
    win_reward_msg: "Вы получили награду!",
    win_points_earned: "очков получено!",
    btn_next_level: "Следующий уровень",
    btn_play_again: "Играть снова",
    btn_home: "Главная",
    btn_close: "Закрыть",
    profile_title: "Мой профиль",
    collection_title: "Моя коллекция",
    history_title: "История уровней",
    stat_total_points: "Всего очков",
    stat_completed: "Пройдено",
    stat_rank: "Звание",
    rank_beginner: "Новичок",
    rank_intermediate: "Средний",
    rank_pro: "Профи",
    rank_master: "Мастер",
    red: "Красный",
    orange: "Оранжевый",
    yellow: "Жёлтый",
    green: "Зелёный",
    blue: "Синий",
    purple: "Фиолетовый",
    pink: "Розовый",
    white: "Белый",
    black: "Чёрный",
    brown: "Коричневый",
    gray: "Серый",
    cyan: "Голубой",
  }
};

// ─── Storage helpers ───────────────────────────────────
const Store = {
  get: (key) => {
    try { return JSON.parse(localStorage.getItem('colorland_' + key)); }
    catch { return null; }
  },
  set: (key, val) => localStorage.setItem('colorland_' + key, JSON.stringify(val)),
  remove: (key) => localStorage.removeItem('colorland_' + key),
};

// ─── Language manager ──────────────────────────────────
const Lang = {
  current: () => Store.get('lang') || 'uz',
  set: (lang) => { Store.set('lang', lang); Lang.apply(); },
  toggle: () => { const next = Lang.current() === 'uz' ? 'ru' : 'uz'; Lang.set(next); },
  t: (key) => TRANSLATIONS[Lang.current()][key] || TRANSLATIONS['uz'][key] || key,
  apply: () => {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      el.textContent = Lang.t(key);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      el.placeholder = Lang.t(el.getAttribute('data-i18n-placeholder'));
    });
    const btn = document.getElementById('langToggle');
    if (btn) btn.textContent = Lang.current() === 'uz' ? '🌐 RU' : '🌐 UZ';
  }
};

// ─── Auth helpers ──────────────────────────────────────
const Auth = {
  currentUser: () => Store.get('current_user'),
  login: (username, password) => {
    const users = Store.get('users') || {};
    const user = users[username];
    if (!user) return { ok: false, msg: 'user_not_found' };
    if (user.password !== btoa(password)) return { ok: false, msg: 'wrong_password' };
    Store.set('current_user', username);
    return { ok: true };
  },
  register: (username, password, name, avatar) => {
    const users = Store.get('users') || {};
    if (users[username]) return { ok: false, msg: 'user_exists' };
    users[username] = {
      username, password: btoa(password), name, avatar,
      points: 0, completedLevels: [], rewards: [], createdAt: Date.now()
    };
    Store.set('users', users);
    Store.set('current_user', username);
    return { ok: true };
  },
  logout: () => {
    Store.remove('current_user');
    window.location.href = 'login.html';
  },
  guard: () => {
    if (!Auth.currentUser()) window.location.href = 'login.html';
  },
  getUserData: () => {
    const u = Auth.currentUser();
    if (!u) return null;
    const users = Store.get('users') || {};
    return users[u];
  },
  updateUser: (data) => {
    const u = Auth.currentUser();
    const users = Store.get('users') || {};
    users[u] = { ...users[u], ...data };
    Store.set('users', users);
  }
};

// ─── Rank calculator ───────────────────────────────────
function getRank(points) {
  if (points >= 500) return 'rank_master';
  if (points >= 200) return 'rank_pro';
  if (points >= 80)  return 'rank_intermediate';
  return 'rank_beginner';
}

function getRankEmoji(points) {
  if (points >= 500) return '👑';
  if (points >= 200) return '🏆';
  if (points >= 80)  return '⭐';
  return '🌱';
}

// ─── Toast notification ────────────────────────────────
function showToast(msg, type = 'success', duration = 2800) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type]}</span><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// ─── Confetti ──────────────────────────────────────────
function launchConfetti(count = 60) {
  const colors = ['#FF4757','#FF6B35','#FFD700','#2ED573','#1E90FF','#A855F7','#FF6EB4'];
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'confetti-piece';
    p.style.cssText = `
      left: ${Math.random() * 100}vw;
      top: -20px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      width: ${6 + Math.random() * 10}px;
      height: ${6 + Math.random() * 10}px;
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
      animation-duration: ${1.5 + Math.random() * 2.5}s;
      animation-delay: ${Math.random() * 0.8}s;
    `;
    document.body.appendChild(p);
    p.addEventListener('animationend', () => p.remove());
  }
}

// ─── Floating bubbles background ──────────────────────
function initBubbles() {
  const bg = document.querySelector('.bubbles-bg');
  if (!bg) return;
  const colors = ['#FF4757','#FF6B35','#FFD700','#2ED573','#1E90FF','#A855F7','#FF6EB4'];
  for (let i = 0; i < 18; i++) {
    const b = document.createElement('div');
    b.className = 'bubble';
    const size = 30 + Math.random() * 80;
    b.style.cssText = `
      width: ${size}px; height: ${size}px;
      background: ${colors[i % colors.length]};
      left: ${Math.random() * 95}%;
      animation-duration: ${8 + Math.random() * 12}s;
      animation-delay: ${Math.random() * 10}s;
    `;
    bg.appendChild(b);
  }
}

// ─── Init language toggle button ──────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initBubbles();
  Lang.apply();
  const btn = document.getElementById('langToggle');
  if (btn) btn.addEventListener('click', () => { Lang.toggle(); });
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', Auth.logout);
});
