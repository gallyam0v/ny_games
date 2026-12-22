    /**
     * Показать готовое окно рекордов поверх Canvas/игры
     * @param {string} gameId - ID игры ('game_1')
     * @param {number} score - Итоговый счёт
     * @param {number} durationSec - Время раунда в секундах
     */
    showGameOverModal(gameId, score, durationSec = 0) {
      // Удаляем старое окно, если вдруг осталось
      const old = document.getElementById('lb-gameover-modal');
      if (old) old.remove();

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
          <div style="text-align: center; font-size: 18px; color: #ffd700; margin-bottom: 15px;">Ваш счёт: <b>${Math.floor(score)}</b></div>
          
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

      // Сразу загружаем таблицу лидеров
      this.renderLeaderboard(gameId, 'lb-modal-list');

      // Кнопка «Сохранить»
      const saveBtn = modal.querySelector('#lb-modal-save');
      if (score <= 0) {
        saveBtn.style.display = 'none'; // Не показываем кнопку, если 0 очков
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
      modal.querySelector('#lb-modal-close').onclick = () => modal.remove();
    }
