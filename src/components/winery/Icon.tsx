const paths = {
  map: 'M3 5.5 9 3l6 2.5L21 3v15.5L15 21l-6-2.5L3 21z M9 3v15.5 M15 5.5V21',
  book: 'M12 5Q8 2 2 4v15q5-2 10 1 5-3 10-1V4q-6-2-10 1Zm0 0v15',
  label: 'M3 3h8l10 10-8 8L3 11z M9 7.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z',
  calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4M8 14h2m4 0h2m-8 3h2',
  down: 'm6 9 6 6 6-6',
  next: 'm9 5 7 7-7 7',
  prev: 'm15 5-7 7 7 7',
  back: 'M21 12H3m7-7-7 7 7 7',
  minus: 'M5 12h14',
  plus: 'M5 12h14M12 5v14',
  check: 'm4 12 5 5L20 6',
  close: 'M6 6l12 12M6 18 18 6',
  retry: 'M4 10a8 8 0 1 1 1 7M4 4v6h6',
  pen: 'M4 20l5-1 12-12-4-4L5 15zM14 6l4 4M4 20h15',
  fit: 'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
  print: 'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
};

export function Icon({ name, size = 20 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}

export function Grapes() {
  return (
    <svg className="grapes" width="40" height="44" viewBox="0 0 40 44" fill="currentColor" aria-hidden="true">
      <path d="M19 12Q18 4 25 1M21 10Q28 3 36 7Q29 15 21 10M17 10Q7 13 3 5Q14 2 17 10"
        fill="#737332" stroke="#737332" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="10" cy="18" r="4.7" /><circle cx="20.5" cy="17" r="4.7" /><circle cx="31" cy="18" r="4.7" />
      <circle cx="15" cy="27" r="4.7" /><circle cx="26" cy="27" r="4.7" /><circle cx="20.5" cy="36" r="4.7" />
    </svg>
  );
}
