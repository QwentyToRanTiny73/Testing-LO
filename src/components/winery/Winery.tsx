import { useEffect, useRef, useState } from 'react';
import { autoplayAllowed } from '../../lib/motion';
import { zones, type Zone } from '../../data/winery';
import { initialProgress, loadProgress, recordSeason, type Attempt, type Progress } from '../../lib/wineryProgress';
import EstateMap from './EstateMap';
import Station from './Station';
import { Grapes, Icon } from './Icon';

const pages = [
  { id: 'map', title: 'Карта', heading: 'Винодельня' },
  { id: 'book', title: 'Журнал', heading: 'Журнал решений' },
  { id: 'label', title: 'Этикетка', heading: 'Этикетка сезона' },
] as const;
type Page = (typeof pages)[number];
const base = import.meta.env.BASE_URL;

function YearPicker({ progress, onChoose }: { progress: Progress; onChoose: (year: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [year, setYear] = useState(progress.year);
  function choose(year: string) {
    dialog.current?.close();
    if (year !== progress.year) onChoose(year);
  }
  return (
    <>
      <button className="year" onClick={() => { setYear(progress.year); dialog.current?.showModal(); }}>
        <Icon name="calendar" size={18} />Урожай {progress.year}<Icon name="down" size={16} />
      </button>
      <dialog ref={dialog} aria-labelledby="year-title">
        <form onSubmit={event => { event.preventDefault(); choose(year); }}>
          <div className="station-heading">
            <h2 id="year-title">Год урожая</h2>
            <button type="button" aria-label="Закрыть" onClick={() => dialog.current?.close()}><Icon name="close" /></button>
          </div>
          <p>У каждого сезона свой журнал и своя этикетка. Задания одинаковы для всех лет.</p>
          <input type="text" inputMode="numeric" pattern="[1-9][0-9]{3}" maxLength={4} required
            aria-label="Год урожая" title="Введите четырёхзначный год" value={year}
            onFocus={event => event.target.select()} onChange={event => setYear(event.target.value)} />
          <div className="seasons">
            {Object.keys(progress.seasons).sort().reverse().map(key => (
              <button type="button" key={key} aria-pressed={key === progress.year} onClick={() => choose(key)}>{key}</button>
            ))}
          </div>
          <button type="submit" className="primary">Открыть сезон</button>
        </form>
      </dialog>
    </>
  );
}

function Journal({ attempts, onSelect }: { attempts: Attempt[]; onSelect: (zone: Zone) => void }) {
  return (
    <ol className="journal">
      {attempts.slice().reverse().map((entry, index) => {
        const zone = zones.find(item => item.id === entry.zone)!;
        return (
          <li key={attempts.length - index}>
            <button onClick={() => onSelect(zone)}>
              <time>{new Date(entry.at).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</time>
              <b>{zone.name}</b>
              <span>{entry.answer}</span>
              <strong className={entry.correct ? 'right' : 'wrong'}>{entry.correct ? 'Верно' : 'Ошибка'}</strong>
              <Icon name="next" size={16} />
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function VintageLabel({ year }: { year: string }) {
  const film = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  function play() {
    const video = film.current!;
    video.currentTime = 0;
    video.play().catch(() => setPlaying(false));
  }

  function skip() {
    film.current?.pause();
    setPlaying(false);
  }

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (autoplayAllowed()) play();
    reduce.addEventListener('change', skip);
    return () => reduce.removeEventListener('change', skip);
  }, []);

  return (
    <div className="vintage">
      <div className="label-stage">
        <div className="wine-label">
          <Grapes />
          <span>Школа виноделия</span>
          <img src={base + 'winery/estate.webp'} alt="" />
          <h2>Партия А-17</h2>
          <strong>{year}</strong>
          <span>Год урожая</span>
        </div>
        <video ref={film} className={playing ? 'show-film' : ''} aria-hidden="true"
          muted playsInline preload="none" src={base + 'winery/label.mp4'}
          onPlaying={() => setPlaying(true)} onEnded={skip}
          onError={() => { setFailed(true); skip(); }} />
      </div>
      <button className="primary" onClick={() => window.print()}><Icon name="print" />Распечатать этикетку</button>
      {!failed && <button className="label-replay" onClick={playing ? skip : play}>
        {playing ? 'Пропустить анимацию' : 'Посмотреть анимацию'}
      </button>}
    </div>
  );
}

export default function Winery() {
  const [save, setSave] = useState({ progress: initialProgress, storageKey: '', notice: '' });
  const [page, setPage] = useState<Page>(pages[0]);
  const [selected, setSelected] = useState<Zone | null>(null);
  const { year, seasons } = save.progress;
  const attempts = seasons[year]?.attempts ?? [];
  const completed = new Set(attempts.filter(entry => entry.correct).map(entry => entry.zone));
  const finished = completed.size === zones.length;
  const active = selected ?? zones[3];
  const playing = page.id === 'map' && !!selected;

  useEffect(() => {
    setSave(loadProgress());
    const id = new URLSearchParams(window.location.search).get('zone');
    const zone = zones.find(item => item.id === id);
    if (zone) setSelected(zone);
  }, []);
  useEffect(() => {
    if (playing && window.matchMedia('(max-width: 979px)').matches) {
      document.getElementById('zone-name')?.focus({ preventScroll: true });
    }
  }, [selected, playing]);

  function open(next: Page, zone: Zone | null = null) {
    setPage(next);
    setSelected(zone);
    if (window.location.protocol !== 'file:') {
      const url = new URL(window.location.href);
      if (zone) url.searchParams.set('zone', zone.id);
      else url.searchParams.delete('zone');
      window.history.replaceState(window.history.state, '', url);
    }
    if (!zone || window.matchMedia('(max-width: 979px)').matches) window.scrollTo(0, 0);
  }

  function chooseYear(year: string) {
    setSave(recordSeason(save, year));
    open(pages[0]);
  }

  function select(zone: Zone) {
    open(pages[0], zone);
  }

  function advance() {
    const index = zones.indexOf(active);
    const order = [...zones.slice(index + 1), ...zones.slice(0, index + 1)];
    const next = order.find(zone => !completed.has(zone.id));
    if (next) select(next);
    else open(pages[2]);
  }

  return (
    <div className={`winery${playing ? ' playing' : ''}`}>
      <header className="game-header">
        <div className="game-width">
          <a className="brand" href={base} aria-label="Testing-LO — на главную школы">
            <Grapes />
            <span>Testing-LO<small>Школа виноделия</small></span>
          </a>
          <nav aria-label="Разделы винодельни">
            {pages.map(item => (
              <button key={item.id} aria-current={page === item ? 'page' : undefined} onClick={() => open(item)}>
                <Icon name={item.id} />{item.title}
              </button>
            ))}
          </nav>
          <YearPicker progress={save.progress} onChoose={chooseYear} />
        </div>
      </header>
      <main className="game-width">
        <div className="game-title">
          <div>
            <h1>{page.heading}</h1>
            <span className="batch">Партия А-17</span>
            {playing && <button className="back" onClick={() => open(pages[0])}><Icon name="back" />К карте</button>}
          </div>
          <div className="season">
            <div>Прогресс сезона <strong>{completed.size} из {zones.length}</strong></div>
            <div role="progressbar" aria-label="Прогресс сезона" aria-valuenow={completed.size} aria-valuemax={zones.length}>
              {zones.map((zone, i) => <span key={zone.id} className={i < completed.size ? 'filled' : ''} />)}
            </div>
          </div>
        </div>
        {save.notice && <p className="notice" role="status">{save.notice}</p>}
        {page.id === 'map' ? (
          <div className="playfield">
            <EstateMap active={active} focused={playing} completed={completed} onSelect={select} />
            <Station key={year + active.id} zone={active} finished={finished} onSelect={select}
              onRecord={entry => setSave(recordSeason(save, year, entry))} onContinue={advance} />
          </div>
        ) : page.id === 'book' && attempts.length ? (
          <Journal attempts={attempts} onSelect={select} />
        ) : page.id === 'label' && finished ? (
          <VintageLabel year={year} />
        ) : (
          <div className="empty-page">
            <Icon name={page.id} size={38} />
            <h2>{page.id === 'book' ? 'Пока нет записей' : 'Этикетка урожая ' + year}</h2>
            <p>{page.id === 'book' ? 'Решите задание в любой зоне. Здесь сохранятся все попытки за выбранный год.'
              : 'Дайте верный ответ в каждой из шести зон, чтобы получить этикетку своей партии.'}</p>
            <button className="primary" onClick={() => select(zones.find(zone => !completed.has(zone.id)) ?? active)}>
              {completed.size ? 'Продолжить сезон' : 'Начать сезон'}<Icon name="next" size={16} />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
