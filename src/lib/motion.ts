// Проверяем при первом показе видео. Вручную его можно запустить всегда.
export function autoplayAllowed() {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return !connection?.saveData && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
