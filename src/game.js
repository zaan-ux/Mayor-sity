import { GRID_W, GRID_H, START_MONEY, BUILDINGS, EVENTS, MILESTONES } from './data';

const SAVE_KEY = 'mayor-city-save-v1';

const clamp = v => Math.max(0, Math.min(100, v));

export function createCity() {
  return {
    month: 1,
    money: START_MONEY,
    taxRate: 10,
    moodOffset: 0,
    milestones: [],
    grid: Array(GRID_W * GRID_H).fill(null),
    log: ['🏰 Вы новый мэр. Начните строить!'],
  };
}

// Пересчёт экономики по всей сетке — для 400 клеток это микросекунды
export function computeStats(grid, taxRate, moodOffset = 0) {
  let pop = 0, jobs = 0, income = 0, hapSum = 0, demand = 0, supply = 0;

  for (const cell of grid) {
    if (!cell) continue;
    const lv = BUILDINGS[cell.t].levels[cell.lv];
    pop += lv.pop || 0;
    jobs += lv.jobs || 0;
    income += lv.income || 0;
    hapSum += lv.hap || 0;
    if (cell.t === 'power') supply += -lv.energy;
    else demand += lv.energy || 0;
  }

  const employed = Math.min(pop, jobs);
  const deficit = Math.max(0, demand - supply);
  const taxBonus = 1 + taxRate / 50;
  const totalIncome = Math.round((income + employed * 2) * taxBonus);

  const happiness = clamp(
    50 + hapSum + moodOffset
    - deficit * 2
    + Math.floor(employed / 5)
    - Math.floor((pop - employed) / 10)
    - Math.round(taxRate / 3)
  );

  return { pop, jobs, employed, demand, supply, deficit, happiness, income: totalIncome };
}

export function place(city, index, type) {
  if (city.grid[index]) return city;
  const cost = BUILDINGS[type].levels[0].cost;
  if (city.money < cost) return city;
  const grid = [...city.grid];
  grid[index] = { t: type, lv: 0 };
  return { ...city, grid, money: city.money - cost };
}

export function upgradeCost(cell) {
  const levels = BUILDINGS[cell.t].levels;
  if (cell.lv + 1 >= levels.length) return null;
  return levels[cell.lv + 1].cost;
}

export function upgrade(city, index) {
  const cell = city.grid[index];
  if (!cell) return city;
  const cost = upgradeCost(cell);
  if (cost === null || city.money < cost) return city;
  const grid = [...city.grid];
  grid[index] = { ...cell, lv: cell.lv + 1 };
  return { ...city, grid, money: city.money - cost };
}

// Возврат — половина всего вложенного в здание
export function refundOf(cell) {
  const levels = BUILDINGS[cell.t].levels;
  let spent = 0;
  for (let i = 0; i <= cell.lv; i++) spent += levels[i].cost;
  return Math.floor(spent / 2);
}

export function demolish(city, index) {
  const cell = city.grid[index];
  if (!cell) return city;
  const grid = [...city.grid];
  grid[index] = null;
  return { ...city, grid, money: city.money + refundOf(cell) };
}

export function nextTurn(city) {
  const stats = computeStats(city.grid, city.taxRate, city.moodOffset || 0);
  const next = {
    ...city,
    month: city.month + 1,
    money: city.money + stats.income,
    moodOffset: Math.round((city.moodOffset || 0) * 0.8), // настроение постепенно откатывается к 0
    log: [...city.log],
  };

  next.log.push(`📅 Месяц ${city.month}: доход ${stats.income >= 0 ? '+' : ''}${stats.income} монет.`);

  for (const m of MILESTONES) {
    if (stats.pop >= m.pop && !next.milestones.includes(m.pop)) {
      next.milestones = [...next.milestones, m.pop];
      next.money += m.bonus;
      next.log.push(`${m.icon} ${m.text} Бонус: +${m.bonus} монет.`);
    }
  }

  if (Math.random() < 0.4) {
    const ev = EVENTS[Math.floor(Math.random() * EVENTS.length)];
    ev.effect(next);
    next.log.push(ev.text);
  }

  if (next.money < 0) {
    next.log.push('💸 Бюджет ушёл в минус! Поднимите налоги или снесите что-нибудь.');
  }
  return next;
}

// --- Сохранения ---

export function save(city) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(city)); } catch { /* нет доступа — играем без сохранений */ }
}

export function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const city = JSON.parse(raw);
    if (!Array.isArray(city.grid) || city.grid.length !== GRID_W * GRID_H) return null;
    return city;
  } catch { return null; }
}

export function resetSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* игнорируем */ }
    }
