import { useEffect, useState } from 'react';
import { BUILDINGS } from './data';
import {
  createCity, computeStats, place, upgrade, upgradeCost,
  demolish, refundOf, nextTurn, save, load, resetSave,
} from './game';
import CityCanvas from './CityCanvas';

export default function App() {
  const [city, setCity] = useState(() => load() || createCity());
  const [selected, setSelected] = useState('house');
  const [popup, setPopup] = useState(null); // индекс клетки для меню здания

  const stats = computeStats(city.grid, city.taxRate, city.moodOffset || 0);

  useEffect(() => { save(city); }, [city]);

  const tapCell = i => {
    if (city.grid[i]) setPopup(i);
    else setCity(place(city, i, selected));
  };

  const cell = popup !== null ? city.grid[popup] : null;

  return (
    <div className="app">
      <h1>🏰 Мэр города</h1>

      <div className="stats">
        <span className="chip">📅 Месяц {city.month}</span>
        <span className="chip">💰 {city.money} монет</span>
        <span className="chip">👥 {stats.pop} чел.</span>
        <span className="chip">💼 {stats.employed}/{stats.jobs} раб. мест</span>
        <span className={`chip ${stats.deficit > 0 ? 'warn' : ''}`}>
          ⚡ {stats.supply}/{stats.demand}
        </span>
        <span className="chip">😊 {stats.happiness}%</span>
        <span className="chip">📈 Доход {stats.income >= 0 ? '+' : ''}{stats.income}</span>
      </div>

      <div className="row">
        <label className="tax">
          Налоги: {city.taxRate}%
          <input
            type="range" min="0" max="25" value={city.taxRate}
            onChange={e => setCity({ ...city, taxRate: +e.target.value })}
          />
        </label>
        <button className="primary" onClick={() => setCity(nextTurn(city))}>
          ▶ Следующий месяц
        </button>
      </div>

      <div className="palette">
        {Object.entries(BUILDINGS).map(([key, b]) => (
          <button
            key={key}
            className={selected === key ? 'on' : ''}
            disabled={city.money < b.levels[0].cost}
            onClick={() => setSelected(key)}
            title={b.desc}
          >
            {b.icon} {b.name} <small>({b.levels[0].cost})</small>
          </button>
        ))}
      </div>

      <CityCanvas city={city} onCellTap={tapCell} />

      <div className="hint">
        Тап по пустой клетке — построить выбранное. Тап по зданию — меню.
        Панорама — палец или зажатая мышь, зум — щипок или колёсико.
      </div>

      <div className="log">
        {city.log.slice(-12).map((line, i) => <div key={i}>{line}</div>)}
      </div>

      <button
        className="danger"
        onClick={() => {
          if (window.confirm('Начать заново? Город будет удалён.')) {
            resetSave();
            setCity(createCity());
            setPopup(null);
          }
        }}
      >
        🔄 Новая игра
      </button>

      {cell && (
        <div className="overlay" onClick={() => setPopup(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>{BUILDINGS[cell.t].icon} {BUILDINGS[cell.t].name}</h3>
            <p>Уровень {cell.lv + 1} из {BUILDINGS[cell.t].levels.length}</p>
            <p className="muted">{BUILDINGS[cell.t].desc}</p>

            {upgradeCost(cell) !== null ? (
              <button
                className="primary"
                disabled={city.money < upgradeCost(cell)}
                onClick={() => setCity(upgrade(city, popup))}
              >
                ⬆ Улучшить — {upgradeCost(cell)} монет
              </button>
            ) : (
              <p>⭐ Максимальный уровень</p>
            )}

            <button
              className="danger"
              onClick={() => { setCity(demolish(city, popup)); setPopup(null); }}
            >
              🧨 Снести (+{refundOf(cell)} монет)
            </button>

            <button onClick={() => setPopup(null)}>Закрыть</button>
          </div>
        </div>
      )}
    </div>
  );
    }
