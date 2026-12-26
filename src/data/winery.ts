// Координаты отмечают оборудование на панораме в процентах от её размера.
export const zones = [
  {
    id: 'vineyard', name: 'Виноградник', x: 14, y: 25,
    question: 'Когда собирать урожай? Для А-17 нужны 21–22 °Bx и кислотность не ниже 6 г/л.',
    explanation: '9 сентября обе цели достигнуты. Раньше в ягодах мало сахара, а к 12 сентября кислотность уже ниже цели.',
    lesson: 'sorta/05-vinograd-faza-zrelosti', topic: 'Зрелость винограда',
  },
  {
    id: 'reception', name: 'Приёмка', x: 37, y: 25,
    question: 'На весах 536 кг. Установите массу тары для 24 ящиков по 1,5 кг, чтобы взвесить сам виноград.',
    explanation: '24 пустых ящика весят 36 кг. Вычитаем их из общего веса и получаем 500 кг винограда.',
    lesson: 'priem-drobl-press/01-vvedenie', topic: 'Приёмка винограда',
  },
  {
    id: 'lab', name: 'Лаборатория', x: 85, y: 34,
    question: 'У двух проб pH равен 3,10. Обязательно ли совпадает их титруемая кислотность?',
    explanation: 'Титрование дало 6,8 и 5,0 г/л. pH отражает активность ионов водорода. Расход щёлочи при титровании зависит также от состава кислот и буферной ёмкости.',
    lesson: 'eno-kisloty-ph/02-ph-i-bufernost', topic: 'pH и буферность',
  },
  {
    id: 'fermentation', name: 'Бродильный цех', x: 55, y: 46,
    question: 'В какой час датчик показал максимум?',
    explanation: 'В 02:00 датчик показал 22,4 °C. Это на 3,8 °C выше предыдущего замера. Уже к 03:00 температура снизилась до 19,2 °C.',
    lesson: 'temperatura-kinetika/01-temperatura-brozheniya', topic: 'Температура брожения',
  },
  {
    id: 'cellar', name: 'Выдержка', x: 22, y: 65,
    question: 'В бочке на 225 л осталось 221,5 л вина. Сколько долить из резерва той же партии, чтобы заполнить бочку без перелива?',
    explanation: 'Не хватает 3,5 л. Доливка уменьшает контакт вина с кислородом. Перед ней нужно проверить качество резервного вина.',
    lesson: 'vyderzhka/03-perelivki-dolivki', topic: 'Переливки и доливки',
  },
  {
    id: 'bottling', name: 'Розлив', x: 83, y: 65,
    question: 'Настройте дозатор для розлива 300 л вина в 400 одинаковых бутылок. Потерями на линии пренебрегаем.',
    explanation: '300 л делим на 400 бутылок. На каждую приходится 0,75 л, или 750 мл. На реальной линии учитывают потери и проверяют объём налива.',
    lesson: 'rozliv/01-rozliv', topic: 'Подготовка к розливу',
  },
] as const;

export type Zone = (typeof zones)[number];
export type ZoneId = Zone['id'];
export const temperatures = [18, 18.6, 22.4, 19.2, 18];
export const samples = [
  { day: 5, brix: 18.5, acidity: 8.2 },
  { day: 9, brix: 21.5, acidity: 6.8 },
  { day: 12, brix: 23.8, acidity: 5.2 },
];
export const labAnswers = ['Да, обязательно', 'Нет, может отличаться'];
export const settings = {
  reception: { label: 'Масса тары', min: 0, max: 60, step: 1, unit: 'кг' },
  cellar: { label: 'Объём доливки', min: 0, max: 6, step: 0.5, unit: 'л' },
  bottling: { label: 'Доза на бутылку', min: 600, max: 900, step: 10, unit: 'мл' },
};

export function decimal(value: number) {
  return value.toFixed(1).replace('.', ',');
}

export function hour(index: number) {
  return String(index).padStart(2, '0') + ':00';
}

export function reading(zone: ZoneId, value: number) {
  switch (zone) {
    case 'vineyard': {
      const sample = samples[value];
      return `${sample.day} сентября · ${decimal(sample.brix)} °Bx · ${decimal(sample.acidity)} г/л`;
    }
    case 'reception': return `Тара ${value} кг · нетто ${536 - value} кг`;
    case 'lab': return labAnswers[value];
    case 'fermentation': return `${hour(value)} · ${decimal(temperatures[value])} °C`;
    case 'cellar': return `Доливка ${decimal(value)} л`;
    case 'bottling': return `${value} мл · ${value * 400 / 1000} л на партию`;
  }
}

export function isCorrect(zone: ZoneId, value: number) {
  switch (zone) {
    case 'vineyard': {
      const { brix, acidity } = samples[value];
      return brix >= 21 && brix <= 22 && acidity >= 6;
    }
    case 'reception': return value === 24 * 1.5;
    case 'lab': return value === 1;
    case 'fermentation': return temperatures[value] === Math.max(...temperatures);
    case 'cellar': return 221.5 + value === 225;
    case 'bottling': return value * 400 === 300_000;
  }
}
