const GAME_ID = 'geometry_dash'; // Укажите нужный ID для leaderboard.js
let roundStartTime = Date.now();
let canRestart = false;

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Константы физики (для строгого шага 60 FPS)
const GRAVITY = 0.72;
const JUMP_FORCE = -12.5;
const PAD_FORCE = -17.5;
const SHIP_THRUST = 0.52;
const SHIP_MAX_SPEED = 6.5;
const GROUND_Y = 340;
const CEILING_Y = 50;
const GAME_SPEED = 6.5;

let currentLevelIndex = 0;
let currentLevel = LEVELS[currentLevelIndex];
let currentSkin = 'santa';

let isGameOver = false;
let isGameStarted = false;
let isWin = false;
let distance = 0;
let attempts = 1;
let isHoldingJump = false;
let bgOffset = 0;
let frameCount = 0;

// Загрузка прогресса по уровням из localStorage
let bestProgress = JSON.parse(localStorage.getItem('gd_xmas_progress')) || Array(LEVELS.length).fill(0);
if (bestProgress.length < LEVELS.length) {
  bestProgress = bestProgress.concat(Array(LEVELS.length - bestProgress.length).fill(0));
}

function calculateTotalScore() {
  let total = 0;
  for (let pct of bestProgress) {
    total += pct * 10;
    if (pct >= 100) total += 500;
  }
  return total;
}

function updateTotalScoreUI() {
  const el = document.getElementById('totalScoreDisplay');
  if (el) el.textContent = calculateTotalScore();
}

function updateSideLeaderboard() {
  if (typeof LeaderboardAPI !== 'undefined') {
    LeaderboardAPI.renderLeaderboard(GAME_ID, 'side-leaderboard-list');
  }
}

function toggleLeaderboard() {
  const panel = document.getElementById('lbPanel');
  const isOpen = panel.classList.toggle('open');
  if (isOpen) {
    updateSideLeaderboard();
  }
}

// Заполнение списка уровней
const levelSelect = document.getElementById('levelSelect');
function renderLevelOptions() {
  levelSelect.innerHTML = '';
  LEVELS.forEach((lvl, idx) => {
    const opt = document.createElement('option');
    opt.value = idx;
    const pct = bestProgress[idx] || 0;
    const mark = pct >= 100 ? ' ✅' : (pct > 0 ? ` [${pct}%]` : '');
    opt.textContent = `${lvl.name}${mark}`;
    levelSelect.appendChild(opt);
  });
  levelSelect.value = currentLevelIndex;
}

renderLevelOptions();
updateTotalScoreUI();

levelSelect.addEventListener('change', (e) => {
  currentLevelIndex = parseInt(e.target.value);
  currentLevel = LEVELS[currentLevelIndex];
  attempts = 1;
  isGameStarted = false;
  resetGame();
  levelSelect.blur();
});

// Переключение скинов
document.querySelectorAll('.skin-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.skin-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentSkin = btn.dataset.skin;
    btn.blur();
  });
});

// Снежинки на фоне
const snowflakes = Array.from({ length: 65 }, () => ({
  x: Math.random() * canvas.width,
  y: Math.random() * canvas.height,
  r: Math.random() * 2.5 + 1,
  speedY: Math.random() * 1.2 + 0.5,
  speedX: (Math.random() - 0.5) * 0.8
}));

// Координаты фоновых ёлочек
const bgTrees = [100, 350, 620, 820];

// Состояние игрока
const player = {
  x: 120,
  y: GROUND_Y - 36,
  size: 36,
  vy: 0,
  angle: 0,
  grounded: true,
  gravityDir: 1,
  mode: 'cube'
};

let particles = [];
let triggeredObjects = new Set();

function spawnParticles(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x: x,
      y: y,
      vx: (Math.random() - 0.5) * 8,
      vy: (Math.random() - 0.5) * 8,
      size: Math.random() * 6 + 2,
      life: 1,
      color: color
    });
  }
}

function resetGame() {
  canRestart = false;
  roundStartTime = Date.now();
  player.y = GROUND_Y - player.size;
  player.vy = 0;
  player.angle = 0;
  player.grounded = true;
  player.gravityDir = 1;
  player.mode = 'cube';
  distance = 0;
  isGameOver = false;
  isWin = false;
  particles = [];
  triggeredObjects.clear();

  if (document.getElementById('lbPanel').classList.contains('open')) {
    updateSideLeaderboard();
  }

  if (isGameStarted) {
    sound.startMusic(currentLevelIndex);
  } else {
    sound.stopMusic();
  }
}

function isLeaderboardModalOpen() {
  const lbPanel = document.getElementById('lbPanel');
  if (lbPanel && lbPanel.classList.contains('open')) return true;

  const modals = document.querySelectorAll('[id*="modal"], [class*="modal"], [id*="leaderboard-overlay"]');
  for (let m of modals) {
    if (m.id !== 'lbPanel' && m.offsetParent !== null && getComputedStyle(m).display !== 'none') {
      return true;
    }
  }
  return false;
}

/*function hideAddressBar() {
  if (window.innerHeight <= 460 || window.innerWidth <= 900) {
    setTimeout(() => window.scrollTo(0, 1), 60);
  }
}*/

// Переход в полноэкранный режим на мобильных в горизонтальной ориентации
function enterMobileFullscreen() {
  const isLandscapeMobile = window.innerHeight <= 460 && window.innerWidth > window.innerHeight;
  if (!isLandscapeMobile) return;

  const docEl = document.documentElement;
  if (!document.fullscreenElement && !document.webkitFullscreenElement) {
    if (docEl.requestFullscreen) {
      docEl.requestFullscreen().catch(() => {});
    } else if (docEl.webkitRequestFullscreen) {
      docEl.webkitRequestFullscreen();
    }
  }
}

// Заменяем старый вызов hideAddressBar() внутри handleActionDown() на enterMobileFullscreen()


/*window.addEventListener('orientationchange', hideAddressBar);
window.addEventListener('resize', () => {
  if (window.innerHeight <= 460) hideAddressBar();
});*/

function handleActionDown() {
  if (isLeaderboardModalOpen()) return;

  enterMobileFullscreen();

  if (!isGameStarted) {
    isGameStarted = true;
    roundStartTime = Date.now();
    sound.startMusic(currentLevelIndex);
    return;
  }

  if (isGameOver || isWin) {
    if (!canRestart) return;
    canRestart = false;

    if (isWin && currentLevelIndex < LEVELS.length - 1) {
      currentLevelIndex++;
      currentLevel = LEVELS[currentLevelIndex];
      levelSelect.value = currentLevelIndex;
      attempts = 1;
      isGameStarted = true;
      resetGame();
      return;
    }
    attempts++;
    resetGame();
    return;
  }

  if (player.mode === 'cube' && player.grounded) {
    player.vy = JUMP_FORCE * player.gravityDir;
    player.grounded = false;
    sound.playJump();
    const pY = player.gravityDir === 1 ? player.y + player.size : player.y;
    spawnParticles(player.x + player.size / 2, pY, '#ffffff', 7);
  }
}

// Управление с клавиатуры
window.addEventListener('keydown', (e) => {
  if (['INPUT', 'TEXTAREA'].includes(e.target.tagName) || isLeaderboardModalOpen()) return;

  if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) {
    e.preventDefault();
    isHoldingJump = true;
    if (!e.repeat) handleActionDown();
  }
  if (e.code === 'KeyR') {
    if ((isGameOver || isWin) && !canRestart) return;
    canRestart = false;
    attempts++;
    isGameStarted = true;
    resetGame();
  }
  if (e.code === 'KeyM') {
    const isOn = sound.toggleMute();
    document.getElementById('soundStatus').textContent = isOn ? 'ВКЛ' : 'ВЫКЛ';
    if (isOn && isGameStarted && !isGameOver && !isWin) {
      sound.startMusic(currentLevelIndex);
    }
  }
});

window.addEventListener('keyup', (e) => {
  if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) isHoldingJump = false;
});

canvas.addEventListener('mousedown', (e) => {
  if (isLeaderboardModalOpen()) return;
  if (e.button === 0) {
    isHoldingJump = true;
    handleActionDown();
  }
});

window.addEventListener('mouseup', () => isHoldingJump = false);

document.addEventListener('touchstart', (e) => {
  if (isLeaderboardModalOpen()) return;
  if (e.target.closest('button, select, a, input, .leaderboard-panel')) return;
  e.preventDefault();
  isHoldingJump = true;
  handleActionDown();
}, { passive: false });

document.addEventListener('touchend', () => {
  isHoldingJump = false;
});
function update() {
  frameCount++;

  // Анимация снега (без dt — работает плавно и без NaN)
  for (let s of snowflakes) {
    s.y += s.speedY;
    s.x += s.speedX - (isGameStarted && !isGameOver && !isWin ? 1.5 : 0);
    if (s.y > canvas.height) {
      s.y = -5;
      s.x = Math.random() * canvas.width;
    }
    if (s.x < 0) s.x = canvas.width;
    if (s.x > canvas.width) s.x = 0;
  }

  // Частицы
  for (let i = particles.length - 1; i >= 0; i--) {
    let p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life -= 0.03;
    if (p.life <= 0) particles.splice(i, 1);
  }

  if (!isGameStarted || isGameOver || isWin) return;

  // Автопрыжок куба при удержании
  if (player.mode === 'cube' && isHoldingJump && player.grounded) {
    handleActionDown();
  }

  distance += GAME_SPEED;
  bgOffset = (bgOffset + GAME_SPEED * 0.25) % 900;

  // Снежный шлейф за игроком
  if (Math.random() < 0.65) {
    particles.push({
      x: player.x,
      y: player.y + player.size / 2 + (Math.random() - 0.5) * 12,
      vx: -3,
      vy: (Math.random() - 0.5) * 1.2,
      size: player.mode === 'ship' ? 5 : 4,
      life: 0.55,
      color: player.mode === 'ship' ? '#ffd700' : '#e0fbfc'
    });
  }

  // Физика движения (строгий шаг 60 FPS)
  if (player.mode === 'cube') {
    player.vy += GRAVITY * player.gravityDir;
    player.y += player.vy;

    if (!player.grounded) {
      player.angle += 6.2 * player.gravityDir;
    } else {
      player.angle = Math.round(player.angle / 90) * 90;
    }
  } else if (player.mode === 'ship') {
    if (isHoldingJump) {
      player.vy -= SHIP_THRUST;
    } else {
      player.vy += SHIP_THRUST * 0.85;
    }
    player.vy = Math.max(-SHIP_MAX_SPEED, Math.min(SHIP_MAX_SPEED, player.vy));
    player.y += player.vy;
    player.angle = player.vy * 3.5;
  }

  player.grounded = false;

  // Пол и потолок
  if (player.y + player.size >= GROUND_Y) {
    player.y = GROUND_Y - player.size;
    player.vy = 0;
    if (player.gravityDir === 1 || player.mode === 'ship') player.grounded = true;
  }
  if (player.y <= CEILING_Y) {
    player.y = CEILING_Y;
    player.vy = 0;
    if (player.gravityDir === -1 || player.mode === 'ship') player.grounded = true;
  }

  // Проверка столкновений с объектами уровня
  for (let i = 0; i < currentLevel.objects.length; i++) {
    let obj = currentLevel.objects[i];
    let screenX = obj.x - distance + player.x;

    // Финишная линия (Победа)
    if (obj.type === 'finish' && screenX <= player.x + player.size) {
      triggerWin();
      return;
    }

    // Шипы (сосульки)
    if (obj.type === 'spike') {
      let spikeW = 36;
      let spikeH = 36;
      let spikeY = obj.ceiling
        ? CEILING_Y + (obj.yOffset || 0)
        : GROUND_Y - spikeH - (obj.yOffset || 0);

      let hitMargin = 9;
      if (
        player.x + player.size - hitMargin > screenX + hitMargin &&
        player.x + hitMargin < screenX + spikeW - hitMargin &&
        player.y + player.size - hitMargin > spikeY + hitMargin &&
        player.y + hitMargin < spikeY + spikeH - hitMargin
      ) {
        die();
        return;
      }
    }

    // Блоки (ледяные платформы со снежной шапкой)
    if (obj.type === 'block') {
      let blockY = obj.ceiling ? CEILING_Y : GROUND_Y - obj.h;

      if (
        player.x + player.size > screenX &&
        player.x < screenX + obj.w &&
        player.y + player.size > blockY &&
        player.y < blockY + obj.h
      ) {
        // Исправлено: вычитаем player.vy без dt, чтобы посадка на блок работала точно
        let prevY = player.y - player.vy;

        if (prevY + player.size <= blockY + 14 && player.vy >= 0) {
          player.y = blockY - player.size;
          player.vy = 0;
          if (player.gravityDir === 1 || player.mode === 'ship') player.grounded = true;
        } else if (prevY >= blockY + obj.h - 14 && player.vy <= 0) {
          player.y = blockY + obj.h;
          player.vy = 0;
          if (player.gravityDir === -1 || player.mode === 'ship') player.grounded = true;
        } else {
          die();
          return;
        }
      }
    }

    // Золотой батут
    if (obj.type === 'pad') {
      let padW = 36;
      let padH = 12;
      let padY = GROUND_Y - padH;

      if (
        !triggeredObjects.has(i) &&
        player.x + player.size > screenX &&
        player.x < screenX + padW &&
        player.y + player.size >= padY &&
        player.y <= GROUND_Y
      ) {
        triggeredObjects.add(i);
        player.vy = PAD_FORCE * player.gravityDir;
        player.grounded = false;
        sound.playPad();
        spawnParticles(screenX + 18, padY, '#ffd700', 18);
      }
    }

    // Порталы
    if (obj.type.startsWith('portal_')) {
      let pW = 30;
      let pH = 110;
      let pY = obj.y || (GROUND_Y - pH - 20);

      if (
        !triggeredObjects.has(i) &&
        player.x + player.size > screenX &&
        player.x < screenX + pW &&
        player.y + player.size > pY &&
        player.y < pY + pH
      ) {
        triggeredObjects.add(i);
        sound.playPortal();
        spawnParticles(screenX + 15, pY + pH / 2, '#ffd700', 22);

        if (obj.type === 'portal_grav_up') {
          player.gravityDir = -1;
          player.mode = 'cube';
        } else if (obj.type === 'portal_grav_down') {
          player.gravityDir = 1;
          player.mode = 'cube';
        } else if (obj.type === 'portal_ship') {
          player.mode = 'ship';
          player.gravityDir = 1;
          player.vy = 0;
        } else if (obj.type === 'portal_cube') {
          player.mode = 'cube';
          player.gravityDir = 1;
        }
      }
    }
  }
}

// Сохранение прогресса и показ окна рекордов только при росте Total Score
function saveAndSubmitRecord(currentPct) {
  const prevTotalScore = calculateTotalScore();

  if (currentPct > bestProgress[currentLevelIndex]) {
    bestProgress[currentLevelIndex] = currentPct;
    localStorage.setItem('gd_xmas_progress', JSON.stringify(bestProgress));
    renderLevelOptions();
    updateTotalScoreUI();
  }

  const newTotalScore = calculateTotalScore();
  const isScoreIncreased = newTotalScore > prevTotalScore;

  setTimeout(() => {
    canRestart = true;
    if (isScoreIncreased) {
      if (typeof LeaderboardAPI !== 'undefined') {
        const durationSec = (Date.now() - roundStartTime) / 1000;
        LeaderboardAPI.showGameOverModal(GAME_ID, Math.floor(newTotalScore), durationSec);
      } else {
        alert('Файл leaderboard.js не загрузился! Проверьте путь к файлу или хостинг.');
      }
    }
  }, 700);
}

function triggerWin() {
  if (isWin) return;
  isWin = true;
  distance = currentLevel.length;
  sound.stopMusic();
  sound.playWin();
  spawnParticles(player.x + 18, player.y + 18, '#ffd700', 50);
  saveAndSubmitRecord(100);
}

function die() {
  if (isGameOver) return;
  isGameOver = true;
  sound.stopMusic();
  sound.playCrash();
  spawnParticles(player.x + player.size / 2, player.y + player.size / 2, '#e63946', 40);

  const currentPct = Math.min(99, Math.floor((distance / currentLevel.length) * 100));
  saveAndSubmitRecord(currentPct);
}
// Отрисовка выбранного новогоднего скина
function drawPlayerSkin(size) {
  const half = size / 2;

  if (currentSkin === 'santa') {
    ctx.fillStyle = '#e63946';
    ctx.fillRect(-half, -half, size, size);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-half, -half, size, 8);
    ctx.beginPath();
    ctx.arc(half + 2, -half + 4, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0b192c';
    ctx.fillRect(-7, -4, 5, 5);
    ctx.fillRect(4, -4, 5, 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-half + 3, 4, size - 6, 12);
  } else if (currentSkin === 'snowman') {
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(-half, -half, size, size);
    ctx.fillStyle = '#e63946';
    ctx.fillRect(-half, 6, size, 6);
    ctx.fillStyle = '#1d3557';
    ctx.fillRect(-8, -8, 5, 5);
    ctx.fillRect(4, -8, 5, 5);
    ctx.fillStyle = '#ff9f1c';
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.lineTo(12, 2);
    ctx.lineTo(0, 5);
    ctx.closePath();
    ctx.fill();
  } else if (currentSkin === 'gift') {
    ctx.fillStyle = '#2a9d8f';
    ctx.fillRect(-half, -half, size, size);
    ctx.fillStyle = '#ffd700';
    ctx.fillRect(-4, -half, 8, size);
    ctx.fillRect(-half, -4, size, 8);
    ctx.fillStyle = '#0b192c';
    ctx.fillRect(-11, -11, 5, 5);
    ctx.fillRect(6, -11, 5, 5);
  } else if (currentSkin === 'elf') {
    ctx.fillStyle = '#06d6a0';
    ctx.fillRect(-half, -half, size, size);
    ctx.fillStyle = '#e63946';
    ctx.fillRect(-half, -half, size, 7);
    ctx.fillStyle = '#0b192c';
    ctx.fillRect(-8, -4, 5, 5);
    ctx.fillRect(4, -4, 5, 5);
    ctx.fillRect(-6, 7, 12, 4);
  }

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.strokeRect(-half, -half, size, size);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Силуэты новогодних ёлок на фоне
  for (let tx of bgTrees) {
    let drawX = ((tx - bgOffset) % 900 + 900) % 900 - 60;
    ctx.fillStyle = 'rgba(20, 55, 85, 0.55)';
    for (let tier = 0; tier < 3; tier++) {
      ctx.beginPath();
      ctx.moveTo(drawX, GROUND_Y - 120 + tier * 28);
      ctx.lineTo(drawX - 28 - tier * 8, GROUND_Y - 75 + tier * 35);
      ctx.lineTo(drawX + 28 + tier * 8, GROUND_Y - 75 + tier * 35);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Падающий снег
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  for (let s of snowflakes) {
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Пол и потолок
  ctx.fillStyle = '#071322';
  ctx.fillRect(0, GROUND_Y, canvas.width, canvas.height - GROUND_Y);
  ctx.fillRect(0, 0, canvas.width, CEILING_Y);

  ctx.fillStyle = '#e0fbfc';
  ctx.fillRect(0, GROUND_Y, canvas.width, 7);
  ctx.fillRect(0, CEILING_Y - 5, canvas.width, 5);

  // Мигающая гирлянда
  const bulbColors = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#ff924c'];
  for (let gx = 20; gx < canvas.width; gx += 45) {
    const colorIdx = (Math.floor(gx / 45) + Math.floor(frameCount / 20)) % bulbColors.length;
    ctx.fillStyle = bulbColors[colorIdx];
    ctx.beginPath();
    ctx.arc(gx, CEILING_Y + 4, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Объекты уровня
  for (let obj of currentLevel.objects) {
    let screenX = obj.x - distance + player.x;
    if (screenX < -250 || screenX > canvas.width + 100) continue;

    if (obj.type === 'spike') {
      let spikeW = 36;
      let spikeH = 36;
      const grad = ctx.createLinearGradient(screenX, 0, screenX + spikeW, 0);
      grad.addColorStop(0, '#ff4d6d');
      grad.addColorStop(1, '#c9184a');
      ctx.fillStyle = grad;
      ctx.beginPath();

      if (obj.ceiling) {
        let spikeY = CEILING_Y + (obj.yOffset || 0);
        ctx.moveTo(screenX, spikeY);
        ctx.lineTo(screenX + spikeW / 2, spikeY + spikeH);
        ctx.lineTo(screenX + spikeW, spikeY);
      } else {
        let spikeY = GROUND_Y - spikeH - (obj.yOffset || 0);
        ctx.moveTo(screenX, spikeY + spikeH);
        ctx.lineTo(screenX + spikeW / 2, spikeY);
        ctx.lineTo(screenX + spikeW, spikeY + spikeH);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    if (obj.type === 'block') {
      let blockY = obj.ceiling ? CEILING_Y : GROUND_Y - obj.h;
      ctx.fillStyle = '#1b4965';
      ctx.fillRect(screenX, blockY, obj.w, obj.h);
      ctx.strokeStyle = '#bee9e8';
      ctx.lineWidth = 2;
      ctx.strokeRect(screenX, blockY, obj.w, obj.h);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(screenX, blockY, obj.w, 6);
    }

    if (obj.type === 'pad') {
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      ctx.arc(screenX + 18, GROUND_Y, 16, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#e63946';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    if (obj.type.startsWith('portal_')) {
      let pW = 26;
      let pH = 110;
      let pY = obj.y || (GROUND_Y - pH - 20);
      let pColor = '#72efdd';
      if (obj.type === 'portal_grav_up') pColor = '#ffd166';
      if (obj.type === 'portal_grav_down') pColor = '#4ea8de';
      if (obj.type === 'portal_ship') pColor = '#f72585';
      if (obj.type === 'portal_cube') pColor = '#06d6a0';

      ctx.strokeStyle = pColor;
      ctx.lineWidth = 4;
      ctx.strokeRect(screenX, pY, pW, pH);
      ctx.fillStyle = pColor + '33';
      ctx.fillRect(screenX, pY, pW, pH);
    }

    if (obj.type === 'finish') {
      ctx.fillStyle = 'rgba(255, 215, 0, 0.25)';
      ctx.fillRect(screenX, CEILING_Y, 26, GROUND_Y - CEILING_Y);
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 3;
      ctx.strokeRect(screenX, CEILING_Y, 26, GROUND_Y - CEILING_Y);
    }
  }

  // Частицы
  for (let p of particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;

  // Игрок
  if (!isGameOver) {
    ctx.save();
    ctx.translate(player.x + player.size / 2, player.y + player.size / 2);
    ctx.rotate((player.angle * Math.PI) / 180);

    if (player.mode === 'cube') {
      drawPlayerSkin(player.size);
    } else {
      // Новогодние сани
      ctx.fillStyle = '#e63946';
      ctx.beginPath();
      ctx.moveTo(22, 4);
      ctx.lineTo(-18, 4);
      ctx.lineTo(-14, -8);
      ctx.lineTo(14, -8);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-20, 11);
      ctx.lineTo(20, 11);
      ctx.quadraticCurveTo(26, 11, 26, 4);
      ctx.stroke();

      ctx.save();
      ctx.translate(-2, -12);
      drawPlayerSkin(16);
      ctx.restore();
    }
    ctx.restore();
  }

  // Прогресс-бар (строгие 100% при победе)
  let progress = isWin ? 1 : Math.min(0.99, distance / currentLevel.length);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.fillRect(260, 16, 300, 10);
  ctx.fillStyle = '#ffd700';
  ctx.fillRect(260, 16, 300 * progress, 10);

  // Интерфейс
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Попытка: ${attempts} | Рекорд: ${bestProgress[currentLevelIndex]}%`, 15, 26);
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.floor(progress * 100)}%`, 785, 26);

  // Экраны состояния
  ctx.textAlign = 'center';
  if (!isGameStarted) {
    ctx.fillStyle = 'rgba(6, 17, 28, 0.76)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText(currentLevel.name.toUpperCase(), canvas.width / 2, 175);
    ctx.fillStyle = '#e0fbfc';
    ctx.font = '18px sans-serif';
    ctx.fillText('Нажмите ПРОБЕЛ или кликните, чтобы начать 🎄', canvas.width / 2, 220);
  } else if (isGameOver) {
    ctx.fillStyle = '#ff4d6d';
    ctx.font = 'bold 38px sans-serif';
    ctx.fillText('ВЫ ВРЕЗАЛИСЬ В СУГРОБ!', canvas.width / 2, 175);
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`Общий счёт (Total Score): ${calculateTotalScore()}`, canvas.width / 2, 210);
    ctx.fillStyle = '#ffffff';
    ctx.font = '17px sans-serif';
    ctx.fillText('Нажмите ПРОБЕЛ для новой попытки', canvas.width / 2, 245);
  } else if (isWin) {
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText('С НОВЫМ ГОДОМ! УРОВЕНЬ ПРОЙДЕН!', canvas.width / 2, 170);
    ctx.fillStyle = '#72efdd';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`Общий счёт (Total Score): ${calculateTotalScore()}`, canvas.width / 2, 208);
    ctx.fillStyle = '#ffffff';
    ctx.font = '17px sans-serif';
    const nextHint = currentLevelIndex < LEVELS.length - 1
      ? 'Нажмите ПРОБЕЛ для перехода на следующий уровень 🎁'
      : 'Вы прошли все 10 уровней! Нажмите ПРОБЕЛ, чтобы сыграть снова 🎉';
    ctx.fillText(`Попыток: ${attempts}. ${nextHint}`, canvas.width / 2, 242);
  }
}

// Цикл с фиксированным физическим шагом (60 FPS) без рывков
const FIXED_STEP = 1000 / 60;
let lastFrameTime = performance.now();
let accumulator = 0;

function loop(now) {
  const frameTime = Math.min(100, now - lastFrameTime);
  lastFrameTime = now;
  accumulator += frameTime;

  while (accumulator >= FIXED_STEP) {
    update();
    accumulator -= FIXED_STEP;
  }

  draw();
  requestAnimationFrame(loop);
}

lastFrameTime = performance.now();
requestAnimationFrame(loop);
