const LeaderboardAPI = (() => {
  // ВСТАВЬТЕ СЮДА ВАШ URL ВЕБ-ПРИЛОЖЕНИЯ ИЗ GOOGLE APPS SCRIPT
  const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycby9BfuREC8hESQUD3oUaHSIrT4IsOMXIousArCDmAQsp2GurLWpL0UslsokMjujjf5Nsg/exec';

  const STORAGE_TOKEN_KEY = 'arcade_player_token';
  const STORAGE_NICK_KEY = 'arcade_player_nick';

  // Переменные для защиты от дублирования окна в цикле draw()
  let isModalDismissed = false;
  let lastScore = -1;

  // Вспомогательная функция: модальное окно для ввода ника
  function askNicknameModal() {
    return new Promise((resolve) => {
      const overlay = document.createElement('div');
      overlay.style.cssText = `
        position: fixed; inset: 0; background: rgba(0,0,0,0.85);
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

      const submit = () => {
        const val = input.value.trim();
        if (val.length < 2) {
          input.style.borderColor = '#ff5555';
          input.focus();
          return;
        }
        close(val);
      };

      overlay.querySelector('#lb-ok-btn').onclick = () => close(input.value.trim());
      overlay.querySelector('#lb-cancel-btn').onclick = () => close(null);
      input.onkeydown = (e) => {
        e.stopPropagation();// не пускает нажатие клавиш (включая пробел) в игру
        if (e.key === 'Enter') close(input.value.trim());
        if (e.key === 'Escape') close(null);
      };
    });
  }

  // Защита от XSS-инъекций при выводе чужих ников (исправлена опечатка с кавычкой)
  function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  return {
    // Получить текущий ник игрока
    getNickname() {
      return localStorage.getItem(STORAGE_NICK_KEY) || null;
    },

    // Сохранить рекорд игрока
    async saveScore(gameId, score, durationSec = 0) {
      if (!score || score <= 0) return false;

      let token = localStorage.getItem(STORAGE_TOKEN_KEY);
      let nickname = '';

      if (!token) {
        nickname = await askNicknameModal();
        if (!nickname) return false;
        nickname = nickname.slice(0, 15);
      }

      try {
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

    // Загрузить и отрисовать таблицу лидеров в указанный блок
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
          const medal = index === 0 ? '??' : index === 1 ? '??' : index === 2 ? '??' : `${index + 1}.`;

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
    },

    // Показать готовое всплывающее окно рекордов поверх Canvas/игры
    showGameOverModal(gameId, score, durationSec = 0) {
      const currentScore = Math.floor(score);

      // Если окно уже закрыли в этом раунде, игнорируем повторные вызовы из draw()
      if (isModalDismissed && currentScore === lastScore) return;

      // Если счёт изменился (начался новый раунд), снимаем блокировку
      if (currentScore !== lastScore) {
        isModalDismissed = false;
        lastScore = currentScore;
      }

      // Защита от повторного открытия, пока окно уже висит на экране
      if (document.getElementById('lb-gameover-modal')) return;

      const modal = document.createElement('div');
      modal.id = 'lb-gameover-modal';
      modal.style.cssText = `
        position: fixed; inset: 0; background: rgba(0,0,0,0.8);
        display: flex; align-items: center; justify-content: center;
        z-index: 99990; font-family: sans-serif; color: #fff;
      `;

      modal.innerHTML = `
        <div style="background: #1e1e24; padding: 20px; border-radius: 14px; width: 90%; max-width: 360px; max-height: 85vh; display: flex; flex-direction: column; box-shadow: 0 10px 30px rgba(0,0,0,0.6);">
          <h2 style="margin: 0 0 5px; text-align: center;">Игра окончена</h2>
          <div style="text-align: center; font-size: 18px; color: #ffd700; margin-bottom: 15px;">Ваш счёт: <b>${currentScore}</b></div>
          
          <button id="lb-modal-save" style="width: 100%; padding: 12px; border: none; border-radius: 8px; background: #28a745; color: #fff; font-size: 16px; font-weight: bold; cursor: pointer; margin-bottom: 15px;">
            Сохранить рекорд
          </button>

          <div style="font-size: 13px; color: #aaa; margin-bottom: 6px;">Топ-15 игроков:</div>
          <div id="lb-modal-list" style="flex: 1; overflow-y: auto; background: #141418; border-radius: 8px; padding: 5px; margin-bottom: 15px; min-height: 120px;"></div>

          <button id="lb-modal-close" style="width: 100%; padding: 10px; border: none; border-radius: 8px; background: #444; color: #fff; font-size: 15px; cursor: pointer;">
            Закрыть
          </button>
        </div>
      `;

      document.body.appendChild(modal);

      // Загружаем таблицу лидеров
      this.renderLeaderboard(gameId, 'lb-modal-list');

      // Кнопка «Сохранить»
      const saveBtn = modal.querySelector('#lb-modal-save');
      if (!score || score <= 0) {
        saveBtn.style.display = 'none';
      }

      saveBtn.onclick = async () => {
        saveBtn.disabled = true;
        saveBtn.textContent = 'Сохранение...';
        const ok = await this.saveScore(gameId, score, durationSec);
        if (ok) {
          saveBtn.textContent = 'Рекорд сохранён!';
          saveBtn.style.background = '#1e7e34';
          this.renderLeaderboard(gameId, 'lb-modal-list');
        } else {
          saveBtn.disabled = false;
          saveBtn.textContent = 'Сохранить рекорд';
        }
      };

      // Кнопка «Закрыть»
      modal.querySelector('#lb-modal-close').onclick = () => {
        isModalDismissed = true;
        modal.remove();
      };
    }
  };
})();
