// Весь баланс и контент — здесь. Новое здание = новый объект, код менять не нужно.

export const GRID_W = 20;
export const GRID_H = 20;
export const START_MONEY = 500;

// Цвет фона клетки по категории здания
export const CAT_COLORS = {
  residential: '#fff3cd',
  commercial: '#d1ecf1',
  industrial: '#f8d7da',
  service: '#e2d5f1',
  leisure: '#d4edda',
  infra: '#e9ecef',
};

// levels[0] — стоимость постройки, levels[1..] — стоимость улучшения до этого уровня
export const BUILDINGS = {
  house: {
    cat: 'residential', name: 'Жилой дом', icon: '🏠',
    desc: 'Жители и налоги. Основа города.',
    levels: [
      { cost: 60, pop: 8, energy: 2 },
      { cost: 140, pop: 18, energy: 3 },
      { cost: 300, pop: 35, energy: 5 },
    ],
  },
  shop: {
    cat: 'commercial', name: 'Магазин', icon: '🏪',
    desc: 'Рабочие места и доход.',
    levels: [
      { cost: 80, jobs: 5, income: 12, energy: 2, hap: 1 },
      { cost: 200, jobs: 10, income: 28, energy: 3, hap: 1 },
    ],
  },
  factory: {
    cat: 'industrial', name: 'Завод', icon: '🏭',
    desc: 'Много денег и работы, но шумит.',
    levels: [
      { cost: 180, jobs: 12, income: 30, energy: 6, hap: -2 },
      { cost: 420, jobs: 24, income: 64, energy: 10, hap: -3 },
    ],
  },
  tower: {
    cat: 'commercial', name: 'Бизнес-центр', icon: '🏢',
    desc: 'Офисы: много работы, дорогая энергия.',
    levels: [
      { cost: 320, jobs: 16, income: 45, energy: 7 },
    ],
  },
  park: {
    cat: 'leisure', name: 'Парк', icon: '🌳',
    desc: 'Жители довольны. Красиво.',
    levels: [{ cost: 30, hap: 3 }],
  },
  plaza: {
    cat: 'leisure', name: 'Площадь', icon: '⛲',
    desc: 'Сердце города. Большой бонус к счастью.',
    levels: [{ cost: 100, hap: 6, jobs: 1, energy: 1 }],
  },
  school: {
    cat: 'service', name: 'Школа', icon: '🏫',
    desc: 'Образование. Требует энергию.',
    levels: [{ cost: 130, jobs: 4, hap: 3, energy: 3 }],
  },
  hospital: {
    cat: 'service', name: 'Больница', icon: '🏥',
    desc: 'Здоровье горожан.',
    levels: [{ cost: 260, jobs: 8, hap: 4, energy: 4 }],
  },
  police: {
    cat: 'service', name: 'Полицейский участок', icon: '🚓',
    desc: 'Порядок на улицах.',
    levels: [{ cost: 180, jobs: 5, hap: 3, energy: 3 }],
  },
  power: {
    cat: 'infra', name: 'Электростанция', icon: '⚡',
    desc: 'Даёт 20 энергии. Содержание дорогое.',
    levels: [{ cost: 260, jobs: 3, income: -12, energy: -20 }],
  },
  road: {
    cat: 'infra', name: 'Дорога', icon: '🛣️',
    desc: 'Планировка города. Задел на будущее.',
    levels: [{ cost: 8 }],
  },
};

// Случайные события при смене месяца (шанс 40%)
export const EVENTS = [
  { id: 'festival', text: '🎉 В городе фестиваль! Настроение +4.',
    effect: s => { s.moodOffset = Math.min(10, (s.moodOffset || 0) + 4); } },
  { id: 'blackout', text: '💡 Скачок напряжения. Настроение -3.',
    effect: s => { s.moodOffset = Math.max(-10, (s.moodOffset || 0) - 3); } },
  { id: 'subsidy', text: '🏛 Пришла субсидия из области: +60 монет.',
    effect: s => { s.money += 60; } },
  { id: 'storm', text: '🌪 Буря повредила крыши: -40 монет.',
    effect: s => { s.money -= 40; } },
  { id: 'fair', text: '🎪 Городская ярмарка: +30 монет.',
    effect: s => { s.money += 30; } },
  { id: 'tourists', text: '🧳 Туристический сезон: +35 монет, настроение +2.',
    effect: s => { s.money += 35; s.moodOffset = Math.min(10, (s.moodOffset || 0) + 2); } },
  { id: 'breakdown', text: '🔧 Авария на коммуникациях: -25 монет.',
    effect: s => { s.money -= 25; } },
  { id: 'strike', text: '🪧 Профсоюзы недовольны: настроение -4.',
    effect: s => { s.moodOffset = Math.max(-10, (s.moodOffset || 0) - 4); } },
];

// Вехи развития: одноразовый бонус за население
export const MILESTONES = [
  { pop: 50, bonus: 80, icon: '🏘️', text: 'Поселение растёт!' },
  { pop: 150, bonus: 150, icon: '🏙️', text: 'Городок появился на карте!' },
  { pop: 300, bonus: 250, icon: '🌆', text: 'Настоящий город!' },
  { pop: 600, bonus: 400, icon: '🌃', text: 'Мегаполис!' },
];
