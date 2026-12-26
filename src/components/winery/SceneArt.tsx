import { zones, type Zone } from '../../data/winery';

// В общей панораме цехов шесть кадров в том же порядке, что и на карте.
export default function SceneArt({ zone, dose }: { zone: Zone; dose?: number }) {
  const index = zones.indexOf(zone);
  return (
    <span className="scene-art" aria-hidden="true" style={{
      backgroundImage: `url("${import.meta.env.BASE_URL}winery/scenes.webp")`,
      backgroundPosition: `${(index % 2) * 100}% ${Math.floor(index / 2) * 50}%`,
    }}>
      {dose && (
        <span key={dose} className="filler">
          {[52, 56.8, 62.6, 70.4, 79, 86.8, 92].map(x => (
            <span key={x} style={{ left: x + '%', animationDuration: dose * 1.5 + 'ms' }} />
          ))}
        </span>
      )}
    </span>
  );
}
