import { useEffect, useRef } from 'react';
import { GRID_W, GRID_H, BUILDINGS, CAT_COLORS } from './data';

const CELL = 48;
const MIN_SCALE = 0.4;
const MAX_SCALE = 3;

export default function CityCanvas({ city, onCellTap }) {
  const ref = useRef(null);
  const cam = useRef({ x: 0, y: 0, scale: 1 });
  const pointers = useRef(new Map());
  const gesture = useRef(null);

  const worldW = GRID_W * CELL;
  const worldH = GRID_H * CELL;

  // Непрерывная отрисовка: дешёвая, зато панорама и зум всегда плавные
  useEffect(() => {
    const canvas = ref.current;
    let raf;

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      if (cw > 0 && canvas.width !== Math.round(cw * dpr)) {
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
      }
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#dff0d8';
      ctx.fillRect(0, 0, cw, ch);

      ctx.save();
      const { x, y, scale } = cam.current;
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      ctx.font = `${CELL * 0.62}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      city.grid.forEach((cell, i) => {
        const col = i % GRID_W;
        const row = Math.floor(i / GRID_W);
        const px = col * CELL;
        const py = row * CELL;

        ctx.strokeStyle = '#c3ddc3';
        ctx.lineWidth = 1;
        ctx.strokeRect(px + 0.5, py + 0.5, CELL - 1, CELL - 1);

        if (cell) {
          const b = BUILDINGS[cell.t];
          ctx.fillStyle = CAT_COLORS[b.cat];
          ctx.fillRect(px + 2, py + 2, CELL - 4, CELL - 4);
          ctx.fillStyle = '#222';
          ctx.fillText(b.icon, px + CELL / 2, py + CELL / 2 + 1);
          if (cell.lv > 0) {
            ctx.font = '10px sans-serif';
            ctx.fillStyle = '#555';
            ctx.fillText(String(cell.lv + 1), px + CELL - 7, py + 8);
            ctx.font = `${CELL * 0.62}px serif`;
            ctx.fillStyle = '#222';
          }
        }
      });

      // Границы мира, чтобы было понятно, где кончается карта
      ctx.strokeStyle = '#8aa68a';
      ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, worldW, worldH);

      ctx.restore();
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [city, worldW, worldH]);

  const toCell = (clientX, clientY) => {
    const rect = ref.current.getBoundingClientRect();
    const { x, y, scale } = cam.current;
    const wx = (clientX - rect.left - x) / scale;
    const wy = (clientY - rect.top - y) / scale;
    const col = Math.floor(wx / CELL);
    const row = Math.floor(wy / CELL);
    if (col < 0 || row < 0 || col >= GRID_W || row >= GRID_H) return -1;
    return row * GRID_W + col;
  };

  const onPointerDown = e => {
    ref.current.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) {
      gesture.current = {
        type: 'drag',
        startX: e.clientX, startY: e.clientY,
        camX: cam.current.x, camY: cam.current.y,
        moved: false,
      };
    } else if (pointers.current.size === 2) {
      const [p1, p2] = [...pointers.current.values()];
      gesture.current = {
        type: 'pinch',
        dist: Math.hypot(p1.x - p2.x, p1.y - p2.y) || 1,
        scale: cam.current.scale,
        camX: cam.current.x, camY: cam.current.y,
      };
    }
  };

  const onPointerMove = e => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    if (!g) return;

    if (g.type === 'drag') {
      const dx = e.clientX - g.startX;
      const dy = e.clientY - g.startY;
      if (Math.abs(dx) + Math.abs(dy) > 6) g.moved = true;
      cam.current.x = g.camX + dx;
      cam.current.y = g.camY + dy;
    } else if (g.type === 'pinch' && pointers.current.size === 2) {
      const [p1, p2] = [...pointers.current.values()];
      const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y) || 1;
      const rect = ref.current.getBoundingClientRect();
      const mx = (p1.x + p2.x) / 2 - rect.left;
      const my = (p1.y + p2.y) / 2 - rect.top;
      const newScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, g.scale * (dist / g.dist)));
      const ratio = newScale / g.scale;
      cam.current.x = mx - (mx - g.camX) * ratio;
      cam.current.y = my - (my - g.camY) * ratio;
      cam.current.scale = newScale;
    }
  };

  const onPointerUp = e => {
    const g = gesture.current;
    pointers.current.delete(e.pointerId);

    if (g && g.type === 'drag' && !g.moved) {
      const i = toCell(e.clientX, e.clientY);
      if (i >= 0) onCellTap(i);
    }

    if (pointers.current.size === 0) {
      gesture.current = null;
    } else if (pointers.current.size === 1) {
      // После щипка остался один палец — продолжаем панораму без случайного тапа
      const [p] = [...pointers.current.values()];
      gesture.current = {
        type: 'drag',
        startX: p.x, startY: p.y,
        camX: cam.current.x, camY: cam.current.y,
        moved: true,
      };
    }
  };

  const onWheel = e => {
    e.preventDefault();
    const rect = ref.current.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const k = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    const newScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, cam.current.scale * k));
    const ratio = newScale / cam.current.scale;
    cam.current.x = mx - (mx - cam.current.x) * ratio;
    cam.current.y = my - (my - cam.current.y) * ratio;
    cam.current.scale = newScale;
  };

  return (
    <canvas
      ref={ref}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
      style={{
        width: '100%',
        height: '58vh',
        display: 'block',
        touchAction: 'none',
        border: '1px solid #b9c9b9',
        borderRadius: 8,
        background: '#dff0d8',
      }}
    />
  );
}
