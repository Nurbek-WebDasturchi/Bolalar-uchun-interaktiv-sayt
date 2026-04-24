/* ===== game.js — Game Data & Engine ===== */

// ─── Color definitions ─────────────────────────────────
const COLORS = {
  red:    { hex: '#FF4757', uz: 'Qizil',       ru: 'Красный' },
  orange: { hex: '#FF7F00', uz: "To'q sariq",  ru: 'Оранжевый' },
  yellow: { hex: '#FFD700', uz: 'Sariq',        ru: 'Жёлтый' },
  green:  { hex: '#2ED573', uz: 'Yashil',       ru: 'Зелёный' },
  blue:   { hex: '#1E90FF', uz: "Ko'k",         ru: 'Синий' },
  purple: { hex: '#A855F7', uz: 'Binafsha',     ru: 'Фиолетовый' },
  pink:   { hex: '#FF6EB4', uz: 'Pushti',       ru: 'Розовый' },
  white:  { hex: '#F0F0F0', uz: 'Oq',           ru: 'Белый', border: '#DDD' },
  black:  { hex: '#2D2D44', uz: 'Qora',         ru: 'Чёрный' },
  brown:  { hex: '#8B4513', uz: 'Jigarrang',    ru: 'Коричневый' },
  gray:   { hex: '#9B9BB0', uz: 'Kulrang',      ru: 'Серый' },
  cyan:   { hex: '#00CED1', uz: 'Moviy',        ru: 'Голубой' },
};

// ─── Level definitions ─────────────────────────────────
const LEVELS = [
  {
    id: 1,
    emoji: '🌈',
    nameUz: 'Asosiy ranglar',
    nameRu: 'Основные цвета',
    descUz: '3 ta rang',
    descRu: '3 цвета',
    colors: ['red', 'blue', 'yellow'],
    questions: 5,
    pointsPerQ: 10,
    reward: '🧸',
    rewardName: 'Ayiqcha',
  },
  {
    id: 2,
    emoji: '🌿',
    nameUz: 'Tabiat ranglari',
    nameRu: 'Цвета природы',
    descUz: '4 ta rang',
    descRu: '4 цвета',
    colors: ['green', 'brown', 'orange', 'yellow'],
    questions: 6,
    pointsPerQ: 12,
    reward: '🌟',
    rewardName: 'Yulduzcha',
  },
  {
    id: 3,
    emoji: '🌸',
    nameUz: 'Yumshoq ranglar',
    nameRu: 'Нежные цвета',
    descUz: '4 ta rang',
    descRu: '4 цвета',
    colors: ['pink', 'purple', 'cyan', 'white'],
    questions: 6,
    pointsPerQ: 14,
    reward: '🎀',
    rewardName: 'Tasmachа',
  },
  {
    id: 4,
    emoji: '🌚',
    nameUz: 'Qorong\'u ranglar',
    nameRu: 'Тёмные цвета',
    descUz: '4 ta rang',
    descRu: '4 цвета',
    colors: ['black', 'gray', 'brown', 'purple'],
    questions: 7,
    pointsPerQ: 15,
    reward: '🎭',
    rewardName: 'Niqob',
  },
  {
    id: 5,
    emoji: '🎨',
    nameUz: 'Barcha ranglar',
    nameRu: 'Все цвета',
    descUz: '6 ta rang',
    descRu: '6 цветов',
    colors: ['red', 'orange', 'yellow', 'green', 'blue', 'purple'],
    questions: 8,
    pointsPerQ: 18,
    reward: '🏆',
    rewardName: 'Kubok',
  },
  {
    id: 6,
    emoji: '👑',
    nameUz: 'Ustaning sinovi',
    nameRu: 'Испытание мастера',
    descUz: 'Barcha ranglar',
    descRu: 'Все цвета',
    colors: Object.keys(COLORS),
    questions: 10,
    pointsPerQ: 20,
    reward: '👑',
    rewardName: 'Toj',
  }
];

// ─── Game State ────────────────────────────────────────
let gameState = null;

function buildGame(levelId) {
  const level = LEVELS.find(l => l.id === levelId);
  if (!level) return null;
  const lang = Lang.current();
  const questions = [];
  for (let i = 0; i < level.questions; i++) {
    const correct = level.colors[Math.floor(Math.random() * level.colors.length)];
    // build 6 options (include correct + 5 random from all)
    const optionsSet = new Set([correct]);
    const allKeys = Object.keys(COLORS);
    while (optionsSet.size < Math.min(6, allKeys.length)) {
      optionsSet.add(allKeys[Math.floor(Math.random() * allKeys.length)]);
    }
    const options = shuffle([...optionsSet]);
    questions.push({ correct, options });
  }
  return { level, questions, current: 0, score: 0, lang };
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ─── Game UI ───────────────────────────────────────────
function openGame(levelId) {
  const user = Auth.getUserData();
  const completedLevels = user.completedLevels || [];
  // Require previous level
  if (levelId > 1 && !completedLevels.includes(levelId - 1)) {
    showToast(Lang.t('level_locked') + ' 🔒', 'warning');
    return;
  }
  gameState = buildGame(levelId);
  if (!gameState) return;
  renderGameModal();
}

function renderGameModal() {
  removeGameModal();
  const overlay = document.createElement('div');
  overlay.className = 'game-overlay';
  overlay.id = 'gameOverlay';
  overlay.innerHTML = `
    <div class="game-modal" id="gameModal">
      <div id="gameContent"></div>
    </div>
  `;
  document.body.appendChild(overlay);
  renderQuestion();
  // Close on backdrop
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeGame();
  });
}

function renderQuestion() {
  const { level, questions, current, score } = gameState;
  const q = questions[current];
  const lang = Lang.current();
  const colorData = COLORS[q.correct];
  const content = document.getElementById('gameContent');
  const levelName = lang === 'uz' ? level.nameUz : level.nameRu;

  content.innerHTML = `
    <div class="game-header">
      <div>
        <span class="level-emoji" style="font-size:22px">${level.emoji}</span>
        <span class="game-level-title" data-text>${levelName}</span>
      </div>
      <div style="display:flex;align-items:center;gap:10px">
        <span class="game-progress-info">${Lang.t('game_progress')} ${current + 1}/${questions.length}</span>
        <button class="modal-close" onclick="closeGame()">✕</button>
      </div>
    </div>

    <div class="game-question">
      <p class="question-text">${Lang.t('game_question')}:</p>
      <div class="color-name-display" id="colorNameDisplay">
        <span class="color-name-uz">${colorData.uz}</span>
        <span class="color-name-ru">${colorData.ru}</span>
      </div>
    </div>

    <div class="color-buttons" id="colorBtns">
      ${q.options.map(key => {
        const c = COLORS[key];
        return `
          <button class="color-btn"
            style="background:${c.hex};${c.border ? 'border-color:'+c.border+';' : ''}"
            data-key="${key}"
            onclick="handleAnswer(this, '${key}', '${q.correct}')">
            <span class="btn-feedback" id="fb_${key}"></span>
          </button>`;
      }).join('')}
    </div>

    <div class="game-scorebar">
      <span>⭐ ${Lang.t('game_score')}: <strong>${score}</strong></span>
      <div style="display:flex;gap:6px">
        ${questions.map((_, i) => `<div style="width:10px;height:10px;border-radius:50%;background:${i < current ? 'var(--green)' : i === current ? 'var(--blue)' : '#DDD'}"></div>`).join('')}
      </div>
    </div>
  `;
}

function handleAnswer(btn, chosen, correct) {
  if (btn.disabled) return;
  // Disable all
  document.querySelectorAll('.color-btn').forEach(b => b.style.pointerEvents = 'none');

  if (chosen === correct) {
    btn.classList.add('correct');
    btn.querySelector('.btn-feedback').textContent = '✓';
    gameState.score += gameState.level.pointsPerQ;
    showToast(Lang.t('game_correct'), 'success', 1200);
    setTimeout(() => {
      gameState.current++;
      if (gameState.current >= gameState.questions.length) {
        renderWinScreen();
      } else {
        renderQuestion();
      }
    }, 900);
  } else {
    btn.classList.add('wrong');
    btn.querySelector('.btn-feedback').textContent = '✗';
    document.getElementById('colorNameDisplay')?.classList.add('shake');
    showToast(Lang.t('game_wrong'), 'error', 1400);
    setTimeout(() => {
      btn.classList.remove('wrong');
      btn.querySelector('.btn-feedback').textContent = '';
      document.querySelectorAll('.color-btn').forEach(b => b.style.pointerEvents = '');
      document.getElementById('colorNameDisplay')?.classList.remove('shake');
    }, 900);
  }
}

function renderWinScreen() {
  const { level, score } = gameState;
  const lang = Lang.current();
  // Save progress
  const user = Auth.getUserData();
  const completedLevels = user.completedLevels || [];
  const rewards = user.rewards || [];
  if (!completedLevels.includes(level.id)) completedLevels.push(level.id);
  if (!rewards.includes(level.reward)) rewards.push(level.reward);
  Auth.updateUser({
    points: (user.points || 0) + score,
    completedLevels,
    rewards
  });

  launchConfetti();

  const content = document.getElementById('gameContent');
  const nextLevel = LEVELS.find(l => l.id === level.id + 1);
  content.innerHTML = `
    <div class="win-screen">
      <span class="win-emoji">${level.reward}</span>
      <h2 class="win-title">${Lang.t('win_title')}</h2>
      <p style="font-size:17px;font-weight:700;color:var(--muted);margin-bottom:6px">${Lang.t('win_reward_msg')}</p>
      <div class="win-reward">${level.reward}</div>
      <p class="win-points">+${score} ${Lang.t('win_points_earned')}</p>
      <div class="win-buttons">
        ${nextLevel ? `<button class="btn btn-success" onclick="closeGame();setTimeout(()=>openGame(${nextLevel.id}),200)">${Lang.t('btn_next_level')} →</button>` : ''}
        <button class="btn btn-primary" onclick="closeGame();setTimeout(()=>openGame(${level.id}),200)">${Lang.t('btn_play_again')}</button>
        <button class="btn" style="background:#F0F0F5;color:var(--text)" onclick="closeGame()">${Lang.t('btn_home')}</button>
      </div>
    </div>
  `;

  // Refresh dashboard UI
  if (typeof renderDashboard === 'function') setTimeout(renderDashboard, 200);
}

function closeGame() {
  removeGameModal();
  gameState = null;
  if (typeof renderDashboard === 'function') renderDashboard();
}

function removeGameModal() {
  document.getElementById('gameOverlay')?.remove();
}
