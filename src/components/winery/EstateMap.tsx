import { useEffect, useState, type PointerEvent } from 'react';
import { zones, type Zone, type ZoneId } from '../../data/winery';
import { Icon } from './Icon';
import SceneArt from './SceneArt';

const overview = { x: 50, y: 50, zoom: 1 };

function camera(x: number, y: number, zoom: number) {
  const edge = 50 / zoom;
  const limit = (v: number) => Math.max(edge, Math.min(100 - edge, v));
  return { x: limit(x), y: limit(y), zoom };
}

interface MapProps {
  active: Zone;
  focused: boolean;
  completed: Set<ZoneId>;
  onSelect: (zone: Zone) => void;
}

export default function EstateMap({ active, focused, completed, onSelect }: MapProps) {
  const [view, setView] = useState(overview);
  const [drag, setDrag] = useState<{ id: number; left: number; top: number; start: typeof view }>();
  const { zoom, x, y } = view;

  useEffect(() => {
    setView(focused ? camera(active.x, active.y, 2.25) : overview);
  }, [active, focused]);

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (zoom === 1 || !event.isPrimary || event.button !== 0 || (event.target as Element).closest('button')) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({ id: event.pointerId, left: event.clientX, top: event.clientY, start: view });
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    if (drag?.id !== event.pointerId) return;
    const dx = (event.clientX - drag.left) / event.currentTarget.clientWidth;
    const dy = (event.clientY - drag.top) / event.currentTarget.clientHeight;
    setView(camera(drag.start.x - dx * 100 / zoom, drag.start.y - dy * 100 / zoom, zoom));
  }

  function select(zone: Zone) {
    setView(camera(zone.x, zone.y, 2.25));
    onSelect(zone);
  }

  return (
    <div className="map-wrap">
      <div className={`estate${zoom > 1 ? ' zoomed' : ''}`} role="group" aria-label="Карта винодельни"
        data-dragging={drag ? true : undefined}
        onPointerDown={startDrag} onPointerMove={move} onLostPointerCapture={() => setDrag(undefined)}>
        <img src={import.meta.env.BASE_URL + 'winery/estate.webp'} width="1536" height="1024" draggable={false}
          alt="Виноградник над бухтой, площадка приёмки, лаборатория, цеха брожения, выдержки и розлива"
          style={{ transform: `translate(${(50 - x) * zoom}%, ${(50 - y) * zoom}%) scale(${zoom})` }} />
        {zones.map((zone, i) => {
          const left = 50 + (zone.x - x) * zoom;
          const top = 50 + (zone.y - y) * zoom;
          const visible = left >= 12 && left <= 88 && top >= 12 && top <= 77;
          const done = completed.has(zone.id);
          return (
            <button type="button" key={zone.id} className={`marker${done ? ' done' : ''}`}
              style={{ left: left + '%', top: top + '%', visibility: visible ? 'visible' : 'hidden' }}
              aria-current={zone === active ? 'location' : undefined}
              aria-label={`${i + 1}. ${zone.name}${done ? ', пройдено' : ''}`}
              onClick={() => select(zone)}>
              {done && <Icon name="check" size={17} />}
              <span className="marker-number">{i + 1}</span>
              <span className="marker-name">{zone.name}</span>
            </button>
          );
        })}
        <div className="map-tools">
          {zoom > 1 && <button className="fit" onClick={() => setView(overview)} aria-label="Показать всю карту">
            <Icon name="fit" /> <span>Вся карта</span>
          </button>}
          <div className="zoom-controls">
            <button aria-label="Уменьшить" disabled={zoom === 1} onClick={() => setView(camera(x, y, Math.max(1, zoom - 0.25)))}>
              <Icon name="minus" />
            </button>
            <output aria-label="Масштаб">{Math.round(zoom * 100)}%</output>
            <button aria-label="Увеличить" disabled={zoom === 3} onClick={() => setView(camera(x, y, Math.min(3, zoom + 0.25)))}>
              <Icon name="plus" />
            </button>
          </div>
        </div>
      </div>
      <nav className="zone-list" aria-label="Производственные зоны">
        {zones.map((zone, i) => (
          <button key={zone.id} onClick={() => select(zone)} className={completed.has(zone.id) ? 'done' : ''}>
            <span className="thumb"><SceneArt zone={zone} /></span>
            <span className="marker-number">{i + 1}</span>{zone.name}
            {completed.has(zone.id) && <span className="sr-only"> пройдено</span>}
          </button>
        ))}
      </nav>
    </div>
  );
}
