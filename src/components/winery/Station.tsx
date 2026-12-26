import { useState } from 'react';
import {
  decimal, hour, isCorrect, labAnswers, reading, samples, settings, temperatures, zones,
  type Zone, type ZoneId,
} from '../../data/winery';
import type { Attempt } from '../../lib/wineryProgress';
import { Icon } from './Icon';
import SceneArt from './SceneArt';

function instrument(zone: ZoneId, selected: number | null, recorded: boolean) {
  const value = selected ?? 0;
  switch (zone) {
    case 'vineyard': {
      const { brix, day } = samples[value];
      return { title: `Проба · ${day} сентября`, display: decimal(brix) + ' °Bx', fraction: (brix - 15) / 12 };
    }
    case 'reception':
      return { title: 'Вес нетто', display: (536 - value) + ' кг', fraction: (60 - value) / 60 };
    case 'lab':
      return recorded
        ? { title: 'Результаты титрования', display: '6,8 и 5,0 г/л', fraction: 0.85 }
        : { title: 'Пробы А и Б', display: 'pH 3,10', fraction: 0.4 };
    case 'fermentation': {
      const index = selected ?? temperatures.length - 1;
      const temperature = temperatures[index];
      return { title: 'Датчик · ' + hour(index), display: decimal(temperature) + ' °C', fraction: (temperature - 16) / 8 };
    }
    case 'cellar': {
      const volume = 221.5 + value;
      if (volume > 225) return { title: 'Перелив', display: decimal(volume - 225) + ' л', fraction: 1 };
      return { title: 'В бочке', display: decimal(volume) + ' л', fraction: (volume - 220) / 5 };
    }
    case 'bottling':
      return { title: 'На 400 бутылок', display: value * 400 / 1000 + ' л', fraction: value / 900 };
  }
}

function Scene({ zone, value, recorded }: { zone: Zone; value: number | null; recorded: boolean }) {
  const { title, display, fraction } = instrument(zone.id, value, recorded);
  const liquid = ['lab', 'cellar', 'bottling'].includes(zone.id);
  return (
    <div className="scene">
      <SceneArt zone={zone} dose={zone.id === 'bottling' && recorded ? value ?? undefined : undefined} />
      {liquid ? (
        <div className="sight-glass" aria-hidden="true">
          <div className="liquid" style={{ height: fraction * 100 + '%' }} />
        </div>
      ) : (
        <div className="dial" aria-hidden="true">
          <div className="needle" style={{ transform: `rotate(${(fraction - 0.5) * 260}deg)` }} />
        </div>
      )}
      <div className="readout"><span>{title}</span><strong>{display}</strong></div>
    </div>
  );
}

interface ControlsProps {
  value: number | null;
  onChange: (value: number) => void;
}

function TemperatureChart({ value, onChange }: ControlsProps) {
  return (
    <div role="group" aria-label="Температура по часам, °C" className="chart">
      {[24, 22, 20, 18, 16].map(tick => (
        <div key={tick} className="grid-line" style={{ bottom: (tick - 16) / 8 * 100 + '%' }}>
          <span>{tick}</span>
        </div>
      ))}
      {temperatures.map((temperature, i) => (
        <button key={i} aria-pressed={i === value} onClick={() => onChange(i)}
          aria-label={reading('fermentation', i)}>
          <span className="bar" style={{ height: (temperature - 16) / 8 * 100 + '%' }}>
            <b>{decimal(temperature)}</b>
          </span>
          <span className="hour">{hour(i)}</span>
        </button>
      ))}
    </div>
  );
}

function Controls({ zone, value, onChange }: ControlsProps & { zone: ZoneId }) {
  if (zone === 'fermentation') return <TemperatureChart value={value} onChange={onChange} />;
  if (zone === 'vineyard') return (
    <div className="samples">
      {samples.map((sample, i) => (
        <button key={sample.day} aria-pressed={value === i} onClick={() => onChange(i)}>
          <b>{sample.day} сен</b>
          <span>{decimal(sample.brix)} °Bx</span>
          <span>{decimal(sample.acidity)} г/л</span>
        </button>
      ))}
    </div>
  );
  if (zone === 'lab') return (
    <div className="lab-choices">
      {labAnswers.map((answer, i) => (
        <button key={answer} aria-pressed={value === i} onClick={() => onChange(i)}>{answer}</button>
      ))}
    </div>
  );
  const { min, max, step, unit, label } = settings[zone];
  const current = value ?? min;
  return (
    <div className="adjustment">
      <label htmlFor="instrument">{label}</label>
      <div className="adjust-buttons">
        <button aria-label="Уменьшить значение" disabled={current === min} onClick={() => onChange(current - step)}>
          <Icon name="minus" />
        </button>
        <output htmlFor="instrument">{String(current).replace('.', ',')} {unit}</output>
        <button aria-label="Увеличить значение" disabled={current === max} onClick={() => onChange(current + step)}>
          <Icon name="plus" />
        </button>
      </div>
      <input id="instrument" type="range" min={min} max={max} step={step} value={current}
        aria-valuetext={current + ' ' + unit} onChange={event => onChange(event.target.valueAsNumber)} />
    </div>
  );
}

interface StationProps {
  zone: Zone;
  finished: boolean;
  onRecord: (attempt: Attempt) => void;
  onSelect: (zone: Zone) => void;
  onContinue: () => void;
}

export default function Station({ zone, finished, onRecord, onSelect, onContinue }: StationProps) {
  const index = zones.indexOf(zone);
  const [value, setValue] = useState<number | null>(null);
  const [result, setResult] = useState<Attempt | null>(null);
  const selected = value ?? (zone.id === 'bottling' ? settings.bottling.min : null);

  function record() {
    if (value === null || result) return;
    const entry = {
      zone: zone.id,
      answer: reading(zone.id, value),
      correct: isCorrect(zone.id, value),
      at: Date.now(),
    };
    setResult(entry);
    onRecord(entry);
  }

  function retry() {
    setValue(null);
    setResult(null);
  }

  return (
    <section className="station" aria-labelledby="zone-name">
      <Scene zone={zone} value={selected} recorded={!!result} />
      <div className="station-body">
        <div className="station-heading">
          <h2 id="zone-name" tabIndex={-1}>{zone.name}</h2>
          <div className="step-through">
            <button aria-label="Предыдущая зона" onClick={() => onSelect(zones[(index + zones.length - 1) % zones.length])}>
              <Icon name="prev" size={17} />
            </button>
            <button aria-label="Следующая зона" onClick={() => onSelect(zones[(index + 1) % zones.length])}>
              <Icon name="next" size={17} />
            </button>
          </div>
        </div>
        {result ? (
          <>
            <div className="result" role="status">
              <strong className={result.correct ? 'right' : 'wrong'}>
                {result.correct ? 'Верно' : 'Есть ошибка'} · {result.answer}
              </strong>
              <p>{zone.explanation}</p>
            </div>
            <div className="result-actions">
              <button className={result.correct ? 'retry' : 'primary'} onClick={retry} aria-label="Попробовать ещё раз">
                <Icon name="retry" />{!result.correct && 'Ещё раз'}
              </button>
              {result.correct && (
                <button className="primary" onClick={onContinue}>
                  {finished ? 'Открыть этикетку' : 'Продолжить'} <Icon name="next" size={16} />
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            <p className="question">{zone.question}</p>
            <Controls zone={zone.id} value={value} onChange={setValue} />
            <button className="primary" disabled={value === null} onClick={record}>
              <Icon name="pen" size={19} />Записать в журнал
            </button>
          </>
        )}
        <a className="lesson" href={import.meta.env.BASE_URL + 'course/' + zone.lesson + '/'}
          target="_blank" rel="noopener">
          <Icon name="book" size={17} />{zone.topic}
        </a>
      </div>
    </section>
  );
}
