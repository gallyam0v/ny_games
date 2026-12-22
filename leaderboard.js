const LeaderboardAPI = (() => {
  // ВСТАВЬТЕ СЮДА ВАШ URL ВЕБ-ПРИЛОЖЕНИЯ ИЗ GOOGLE APPS SCRIPT
  const SCRIPT_URL = 'https://google.com';

  const STORAGE_TOKEN_KEY = 'arcade_player_token';
  const STORAGE_NICK_KEY = 'arcade_player_nick';

  // Вспомогательная функция: красивое окно ввода ника вместо стандартного prompt()
  function askNicknameModal() {
    return new Promise((resolve) => {
      const overlay = document.createElement('div');
      overlay.style.cssText = `
        position: fixed; inset: 0; background: rgba(0,0,0,0.75);
        display: flex; align-items: center; justify-content: center;
        z-index: 99999; font-family: sans-serif;
      `;

      overlay.innerHTML = `
        <div style="background: #222; color: #fff; padding: 20px; border-radius: 12px; width: 90%; max-width: 320px; text-align: center; box-shadow: 0 10px 25px rgba(0,0,0,0.5);">
          <h3 style="margin: 0 0 10px; font-size: 18px;">Новый рекорд!</h3>
          <p style="margin: 0 0 15px; font-size: 14px; color: #bbb;">Введите ваш никнейм для таблицы лидеров (от 2 до 15 символов):</p>
          <input id="lb-nick-input" type="text" maxlength="15" placeholder="Ваш ник..." style="width: 100%; box-sizing: border-box; padding: 10px; border-radius: 6px; border: 1px solid #444; background: #111; color: #fff; font-size: 16px; margin-bottom: 15px; outline: none;">
          <div style="display: flex; gap: 10px;">
            <button id="lb-cancel-btn" style="flex: 1; padding: 10px; border: none; border-radius: 6px; background: #444; color: #fff; cursor: pointer;">Отмена</button>
            <button id="lb-ok-btn" style="flex: 1; padding: 10px; border: none; border-radius: 6px; background: #28a745; color: #fff; font-weight: bold; cursor: pointer;">Сохранить</button>
          </div>
        </div>
      `;

      document.body.appendChild(overlay);
      const input = overlay.querySelector('#lb-nick-input');
      input.focus();

      const close = (val) => {
        overlay.remove();
        resolve(val);
      };

      overlay.querySelector('#lb-ok-btn').onclick = () => close(input.value.trim());
      overlay.querySelector('#lb-cancel-btn').onclick = () => close(null);
      input.onkeydown = (e) => {
        if (e.key === 'Enter') close(input.value.trim());
        if (e.key === 'Escape') close(null);
      };
    });
  }

  // Защита от XSS-инъекций при выводе чужих ников в HTML
  function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  return {
    // Получить текущий ник игрока (если уже зарегистрирован)
    getNickname() {
      return localStorage.getItem(STORAGE_NICK_KEY) || null;
    },

    /**
     * Сохранить рекорд игрока
     * @param {string} gameId - ID игры из GAMES_CONFIG (например, 'game_1')
     * @param {number} score - Набранные очки
     * @param {number} durationSec - Длительность раунда в секундах (для античита)
     * @returns {Promise<boolean>} - true, если успешно сохранено
     */
    async saveScore(gameId, score, durationSec = 0) {
      if (!score || score <= 0) return false;

      let token = localStorage.getItem(STORAGE_TOKEN_KEY);
      let nickname = '';

      // Если токена нет — игрок сохраняет рекорд впервые во всей серии игр
      if (!token) {
        nickname = await askNicknameModal();
        if (!nickname) return false; // Игрок нажал «Отмена»
        nickname = nickname.slice(0, 15);
      }

      try {
        // Не ставим заголовок Content-Type: application/json, чтобы избежать CORS-ошибок в Google Apps Script
        const response = await fetch(SCRIPT_URL, {
          method: 'POST',
          body: JSON.stringify({
            gameId: gameId,
            token: token,
            nickname: nickname,
            score: Math.floor(score),
            duration: Math.floor(durationSec)
          })
        });

        const result = await response.json();

        if (result.status === 'error') {
          alert('Ошибка: ' + result.message);
          return false;
        }

        if (result.status === 'ok') {
          // Сохраняем выданный паспорт игрока для всех 20 игр
          if (result.token) {
            localStorage.setItem(STORAGE_TOKEN_KEY, result.token);
          }
          if (result.nickname) {
            localStorage.setItem(STORAGE_NICK_KEY, result.nickname);
          }
          return true;
        }
      } catch (err) {
        console.error('Ошибка сети при сохранении рекорда:', err);
        alert('Не удалось связаться с сервером рекордов.');
      }
      return false;
    },

    /**
     * Загрузить и отрисовать таблицу лидеров в указанный HTML-элемент
     * @param {string} gameId - ID игры (например, 'game_1')
     * @param {string} containerId - ID HTML-блока (например, 'leaderboard-box')
     */
    async renderLeaderboard(gameId, containerId) {
      const container = document.getElementById(containerId);
      if (!container) return;

      container.innerHTML = '<div style="text-align:center; padding:10px; opacity:0.7;">Загрузка рекордов...</div>';

      try {
        const url = `${SCRIPT_URL}?gameId=${encodeURIComponent(gameId)}`;
        const response = await fetch(url);
        const result = await response.json();

        if (result.status !== 'ok') {
          container.innerHTML = `<div style="color:#ff5555;">${escapeHTML(result.message)}</div>`;
          return;
        }

        const list = result.leaderboard || [];
        if (list.length === 0) {
          container.innerHTML = '<div style="text-align:center; padding:10px; opacity:0.7;">Пока нет рекордов. Станьте первым!</div>';
          return;
        }

        const myNick = this.getNickname();
        let html = '<table style="width:100%; border-collapse:collapse; font-family:sans-serif; font-size:14px;">';

        list.forEach((item, index) => {
          const isMe = myNick && item.nickname.toLowerCase() === myNick.toLowerCase();
          const rowBg = isMe ? 'background: rgba(40, 167, 69, 0.25); font-weight: bold;' : '';
          const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;

          html += `
            <tr style="border-bottom: 1px solid rgba(255,255,255,0.1); ${rowBg}">
              <td style="padding: 8px; width: 35px;">${medal}</td>
              <td style="padding: 8px;">${escapeHTML(item.nickname)}</td>
              <td style="padding: 8px; text-align: right;">${item.score}</td>
            </tr>
          `;
        });

        html += '</table>';
        container.innerHTML = html;

      } catch (err) {
        console.error('Ошибка загрузки топа:', err);
        container.innerHTML = '<div style="color:#ff5555;">Ошибка загрузки таблицы лидеров</div>';
      }
    }
  };
})();
