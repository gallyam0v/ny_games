const LEVELS = [
  // УРОВЕНЬ 1: Лёгкий (Знакомство с управлением и батутами)
  {
    name: "1. Снежный старт (Лёгкий)",
    color: "#72efdd",
    length: 4200,
    objects: [
      { x: 550, type: 'spike' },
      { x: 900, type: 'spike' },
      { x: 936, type: 'spike' },
      { x: 1300, type: 'block', w: 60, h: 45 },
      { x: 1500, type: 'block', w: 60, h: 85 },
      { x: 1700, type: 'block', w: 140, h: 120 },
      { x: 1890, type: 'spike' },
      { x: 1926, type: 'spike' },
      { x: 2350, type: 'pad' },
      { x: 2490, type: 'block', w: 60, h: 135 },
      { x: 2900, type: 'block', w: 260, h: 45 },
      { x: 3010, type: 'spike', yOffset: 45 },
      { x: 3500, type: 'pad' },
      { x: 3660, type: 'spike' },
      { x: 3696, type: 'spike' },
      { x: 3732, type: 'spike' },
      { x: 4200, type: 'finish' }
    ]
  },

  // УРОВЕНЬ 2: Лёгкий+ (Прыжки по ледяным платформам)
  {
    name: "2. Ледяная тропа (Лёгкий)",
    color: "#48cae4",
    length: 4500,
    objects: [
      { x: 500, type: 'block', w: 120, h: 45 },
      { x: 760, type: 'block', w: 120, h: 85 },
      { x: 1020, type: 'block', w: 120, h: 45 },
      { x: 1200, type: 'spike' },
      { x: 1236, type: 'spike' },
      { x: 1600, type: 'pad' },
      { x: 1760, type: 'block', w: 180, h: 130 },
      { x: 1840, type: 'spike', yOffset: 130 },
      { x: 2250, type: 'spike' },
      { x: 2550, type: 'spike' },
      { x: 2586, type: 'spike' },
      { x: 2900, type: 'block', w: 80, h: 50 },
      { x: 3120, type: 'block', w: 80, h: 95 },
      { x: 3340, type: 'block', w: 160, h: 140 },
      { x: 3750, type: 'pad' },
      { x: 3920, type: 'spike' },
      { x: 3956, type: 'spike' },
      { x: 4500, type: 'finish' }
    ]
  },

  // УРОВЕНЬ 3: Средний (Первая смена гравитации)
  {
    name: "3. Северное сияние (Средний)",
    color: "#b5179e",
    length: 4700,
    objects: [
      { x: 550, type: 'spike' },
      { x: 850, type: 'pad' },
      { x: 1020, type: 'block', w: 140, h: 110 },
      { x: 1450, type: 'portal_grav_up' },
      { x: 1850, type: 'spike', ceiling: true },
      { x: 2200, type: 'spike', ceiling: true },
      { x: 2236, type: 'spike', ceiling: true },
      { x: 2550, type: 'block', w: 180, h: 45, ceiling: true },
      { x: 3000, type: 'portal_grav_down' },
      { x: 3350, type: 'spike' },
      { x: 3386, type: 'spike' },
      { x: 3750, type: 'pad' },
      { x: 3920, type: 'portal_grav_up' },
      { x: 4250, type: 'spike', ceiling: true },
      { x: 4500, type: 'portal_grav_down' },
      { x: 4700, type: 'finish' }
    ]
  },

  // УРОВЕНЬ 4: Средний (Полёт на санях Санты)
  {
    name: "4. Полёт на санях (Средний)",
    color: "#f72585",
    length: 5000,
    objects: [
      { x: 550, type: 'spike' },
      { x: 850, type: 'spike' },
      { x: 886, type: 'spike' },
      { x: 1200, type: 'portal_ship' },
      { x: 1550, type: 'block', w: 80, h: 85 },
      { x: 1550, type: 'block', w: 80, h: 75, ceiling: true },
      { x: 1950, type: 'block', w: 80, h: 125 },
      { x: 1950, type: 'block', w: 80, h: 40, ceiling: true },
      { x: 2350, type: 'block', w: 80, h: 45 },
      { x: 2350, type: 'block', w: 80, h: 120, ceiling: true },
      { x: 2750, type: 'block', w: 90, h: 90 },
      { x: 2750, type: 'block', w: 90, h: 85, ceiling: true },
      { x: 3150, type: 'portal_cube' },
      { x: 3500, type: 'spike' },
      { x: 3800, type: 'pad' },
      { x: 3960, type: 'block', w: 160, h: 120 },
      { x: 4400, type: 'spike' },
      { x: 4436, type: 'spike' },
      { x: 5000, type: 'finish' }
    ]
  },

  // УРОВЕНЬ 5: Средний+ (Ритмичные батуты и платформы)
  {
    name: "5. Перезвон бубенцов (Средний+)",
    color: "#ffd166",
    length: 5100,
    objects: [
      { x: 500, type: 'pad' },
      { x: 660, type: 'block', w: 120, h: 130 },
      { x: 920, type: 'block', w: 120, h: 90 },
      { x: 1180, type: 'block', w: 120, h: 50 },
      { x: 1450, type: 'spike' },
      { x: 1486, type: 'spike' },
      { x: 1850, type: 'pad' },
      { x: 2020, type: 'spike' },
      { x: 2056, type: 'spike' },
      { x: 2092, type: 'spike' },
      { x: 2450, type: 'block', w: 220, h: 55 },
      { x: 2540, type: 'spike', yOffset: 55 },
      { x: 2950, type: 'pad' },
      { x: 3120, type: 'block', w: 100, h: 140 },
      { x: 3400, type: 'spike' },
      { x: 3700, type: 'pad' },
      { x: 3870, type: 'block', w: 100, h: 140 },
      { x: 4250, type: 'spike' },
      { x: 4286, type: 'spike' },
      { x: 4650, type: 'spike' },
      { x: 4686, type: 'spike' },
      { x: 5100, type: 'finish' }
    ]
  },
  // УРОВЕНЬ 6: Выше среднего (Гравитационный слалом)
  {
    name: "6. Вьюга на потолке (Сложный)",
    color: "#06d6a0",
    length: 5300,
    objects: [
      { x: 500, type: 'portal_grav_up' },
      { x: 850, type: 'spike', ceiling: true },
      { x: 1150, type: 'block', w: 140, h: 55, ceiling: true },
      { x: 1450, type: 'spike', ceiling: true },
      { x: 1486, type: 'spike', ceiling: true },
      { x: 1850, type: 'portal_grav_down' },
      { x: 2150, type: 'spike' },
      { x: 2186, type: 'spike' },
      { x: 2500, type: 'pad' },
      { x: 2660, type: 'portal_grav_up' },
      { x: 3000, type: 'block', w: 180, h: 50, ceiling: true },
      { x: 3070, type: 'spike', ceiling: true, yOffset: 50 },
      { x: 3500, type: 'portal_grav_down' },
      { x: 3850, type: 'block', w: 80, h: 55 },
      { x: 4070, type: 'block', w: 80, h: 105 },
      { x: 4350, type: 'spike' },
      { x: 4386, type: 'spike' },
      { x: 4750, type: 'pad' },
      { x: 4920, type: 'spike' },
      { x: 4956, type: 'spike' },
      { x: 5300, type: 'finish' }
    ]
  },

  // УРОВЕНЬ 7: Сложный (Ледяные пещеры на кораблике)
  {
    name: "7. Ледяные пещеры (Сложный)",
    color: "#00bbf9",
    length: 5500,
    objects: [
      { x: 450, type: 'portal_ship' },
      { x: 800, type: 'block', w: 90, h: 100 },
      { x: 800, type: 'block', w: 90, h: 90, ceiling: true },
      { x: 1200, type: 'block', w: 90, h: 140 },
      { x: 1200, type: 'block', w: 90, h: 50, ceiling: true },
      { x: 1600, type: 'block', w: 90, h: 50 },
      { x: 1600, type: 'block', w: 90, h: 140, ceiling: true },
      { x: 2000, type: 'block', w: 120, h: 105 },
      { x: 2000, type: 'block', w: 120, h: 95, ceiling: true },
      { x: 2450, type: 'block', w: 90, h: 60 },
      { x: 2450, type: 'block', w: 90, h: 130, ceiling: true },
      { x: 2850, type: 'block', w: 90, h: 135 },
      { x: 2850, type: 'block', w: 90, h: 55, ceiling: true },
      { x: 3300, type: 'portal_cube' },
      { x: 3650, type: 'spike' },
      { x: 3686, type: 'spike' },
      { x: 4000, type: 'pad' },
      { x: 4160, type: 'block', w: 160, h: 130 },
      { x: 4550, type: 'spike' },
      { x: 4586, type: 'spike' },
      { x: 4950, type: 'spike' },
      { x: 4986, type: 'spike' },
      { x: 5500, type: 'finish' }
    ]
  },

  // УРОВЕНЬ 8: Сложный (Быстрая смена режимов)
  {
    name: "8. Фабрика подарков (Сложный)",
    color: "#ff9f1c",
    length: 5600,
    objects: [
      { x: 500, type: 'spike' },
      { x: 536, type: 'spike' },
      { x: 850, type: 'pad' },
      { x: 1010, type: 'portal_grav_up' },
      { x: 1350, type: 'spike', ceiling: true },
      { x: 1650, type: 'portal_ship' },
      { x: 2050, type: 'block', w: 90, h: 100 },
      { x: 2050, type: 'block', w: 90, h: 95, ceiling: true },
      { x: 2450, type: 'block', w: 90, h: 55 },
      { x: 2450, type: 'block', w: 90, h: 140, ceiling: true },
      { x: 2850, type: 'portal_cube' },
      { x: 3200, type: 'block', w: 70, h: 50 },
      { x: 3410, type: 'block', w: 70, h: 95 },
      { x: 3620, type: 'block', w: 140, h: 140 },
      { x: 3820, type: 'spike' },
      { x: 3856, type: 'spike' },
      { x: 4250, type: 'pad' },
      { x: 4410, type: 'portal_grav_up' },
      { x: 4750, type: 'spike', ceiling: true },
      { x: 4786, type: 'spike', ceiling: true },
      { x: 5150, type: 'portal_grav_down' },
      { x: 5380, type: 'spike' },
      { x: 5600, type: 'finish' }
    ]
  },

  // УРОВЕНЬ 9: Эксперт (Точные тайминги и ловушки)
  {
    name: "9. Полночь у курантов (Эксперт)",
    color: "#e63946",
    length: 5800,
    objects: [
      { x: 480, type: 'spike' },
      { x: 516, type: 'spike' },
      { x: 820, type: 'block', w: 60, h: 55 },
      { x: 1030, type: 'block', w: 60, h: 105 },
      { x: 1240, type: 'block', w: 60, h: 155 },
      { x: 1450, type: 'spike' },
      { x: 1486, type: 'spike' },
      { x: 1522, type: 'spike' },
      { x: 1900, type: 'pad' },
      { x: 2060, type: 'portal_grav_up' },
      { x: 2400, type: 'block', w: 160, h: 55, ceiling: true },
      { x: 2460, type: 'spike', ceiling: true, yOffset: 55 },
      { x: 2850, type: 'spike', ceiling: true },
      { x: 2886, type: 'spike', ceiling: true },
      { x: 3250, type: 'portal_ship' },
      { x: 3650, type: 'block', w: 100, h: 110 },
      { x: 3650, type: 'block', w: 100, h: 90, ceiling: true },
      { x: 4050, type: 'block', w: 100, h: 60 },
      { x: 4050, type: 'block', w: 100, h: 140, ceiling: true },
      { x: 4450, type: 'portal_cube' },
      { x: 4800, type: 'spike' },
      { x: 4836, type: 'spike' },
      { x: 5150, type: 'pad' },
      { x: 5320, type: 'spike' },
      { x: 5356, type: 'spike' },
      { x: 5392, type: 'spike' },
      { x: 5800, type: 'finish' }
    ]
  },

  // УРОВЕНЬ 10: Хардкор (Финальное испытание Нового года)
  {
    name: "10. Новогодний Хардкор (Экстрим)",
    color: "#ffd700",
    length: 6200,
    objects: [
      { x: 450, type: 'spike' },
      { x: 486, type: 'spike' },
      { x: 780, type: 'pad' },
      { x: 940, type: 'block', w: 80, h: 140 },
      { x: 1160, type: 'block', w: 80, h: 95 },
      { x: 1380, type: 'block', w: 80, h: 50 },
      { x: 1620, type: 'spike' },
      { x: 1656, type: 'spike' },
      { x: 1692, type: 'spike' },
      { x: 2050, type: 'portal_grav_up' },
      { x: 2380, type: 'spike', ceiling: true },
      { x: 2416, type: 'spike', ceiling: true },
      { x: 2750, type: 'block', w: 150, h: 55, ceiling: true },
      { x: 3100, type: 'portal_grav_down' },
      { x: 3400, type: 'pad' },
      { x: 3560, type: 'portal_ship' },
      { x: 3950, type: 'block', w: 90, h: 115 },
      { x: 3950, type: 'block', w: 90, h: 90, ceiling: true },
      { x: 4320, type: 'block', w: 90, h: 65 },
      { x: 4320, type: 'block', w: 90, h: 140, ceiling: true },
      { x: 4690, type: 'block', w: 90, h: 135 },
      { x: 4690, type: 'block', w: 90, h: 70, ceiling: true },
      { x: 5080, type: 'portal_cube' },
      { x: 5400, type: 'spike' },
      { x: 5436, type: 'spike' },
      { x: 5750, type: 'pad' },
      { x: 5920, type: 'spike' },
      { x: 5956, type: 'spike' },
      { x: 5992, type: 'spike' },
      { x: 6200, type: 'finish' }
    ]
  }
];
