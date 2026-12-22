import { useEffect, useMemo, useState } from 'react';
import { FiGithub } from 'react-icons/fi';
import { profile } from '../data/profile';

// Heatmap kontribusi GitHub memakai API publik tanpa token.
// Hasil di-cache per hari supaya tidak kena rate limit.
const API = 'https://github-contributions-api.jogruber.de/v4';
const CACHE_KEY = 'porto-gh-heatmap';
const CACHE_TTL = 6 * 60 * 60 * 1000;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const DAY_LABELS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function readCache(username) {
  try {
    const raw = localStorage.getItem(`${CACHE_KEY}:${username}`);
    if (!raw) return null;
    const { at, data } = JSON.parse(raw);
    return Date.now() - at < CACHE_TTL ? data : null;
  } catch {
    return null;
  }
}

function useContributions(username) {
  const [state, setState] = useState(() => {
    const cached = readCache(username);
    return cached ? { status: 'ready', data: cached } : { status: 'loading', data: null };
  });

  useEffect(() => {
    const cached = readCache(username);
    if (cached) {
      setState({ status: 'ready', data: cached });
      return undefined;
    }

    const controller = new AbortController();
    (async () => {
      try {
        const res = await fetch(`${API}/${username}?y=last`, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        const data = { days: json.contributions ?? [], total: json.total ?? {} };
        localStorage.setItem(`${CACHE_KEY}:${username}`, JSON.stringify({ at: Date.now(), data }));
        setState({ status: 'ready', data });
      } catch (error) {
        if (error.name !== 'AbortError') setState({ status: 'error', data: null });
      }
    })();

    return () => controller.abort();
  }, [username]);

  return state;
}

function computeStats(days) {
  const active = days.filter((day) => day.count > 0);
  let longest = 0;
  let run = 0;
  for (const day of days) {
    run = day.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  let current = 0;
  for (let i = days.length - 1; i >= 0; i -= 1) {
    if (days[i].count > 0) current += 1;
    else break;
  }
  return {
    total: days.reduce((sum, day) => sum + day.count, 0),
    active: active.length,
    longest,
    current,
  };
}

// Susun 7 baris (hari) x N kolom (minggu) mulai hari Minggu.
function toWeeks(days) {
  if (!days.length) return [];
  const weeks = [];
  const first = new Date(`${days[0].date}T00:00:00`);
  const startOffset = first.getDay();
  let week = new Array(startOffset).fill(null);

  for (const day of days) {
    week.push(day);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length) weeks.push(week);
  return weeks;
}

const LEVEL_CLASS = [
  'bg-neutral-200/80',
  'bg-neutral-400',
  'bg-neutral-500',
  'bg-neutral-700',
  'bg-neutral-900',
];

export default function GithubActivity() {
  const username = profile.socials.github.username;
  const { status, data } = useContributions(username);
  const days = data?.days ?? [];
  const stats = useMemo(() => computeStats(days), [days]);
  const weeks = useMemo(() => toWeeks(days), [days]);

  const monthColumns = useMemo(() => {
    const columns = [];
    weeks.forEach((week, index) => {
      const firstDay = week.find(Boolean);
      if (!firstDay) return;
      const month = new Date(`${firstDay.date}T00:00:00`).getMonth();
      if (index === 0 || month !== new Date(`${weeks[index - 1].find(Boolean).date}T00:00:00`).getMonth()) {
        columns.push({ index, label: MONTHS[month] });
      }
    });
    return columns;
  }, [weeks]);

  const rangeLabel = days.length
    ? `${new Date(`${days[0].date}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} - ${new Date(`${days[days.length - 1].date}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}`
    : '';

  const statItems = [
    { label: 'Total', value: `${stats.total} kontribusi` },
    { label: 'Hari aktif', value: stats.active },
    { label: 'Streak terpanjang', value: `${stats.longest} hari` },
    { label: 'Streak saat ini', value: `${stats.current} hari` },
  ];

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FiGithub className="text-neutral-500" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-neutral-900">Kontribusi GitHub</h3>
        </div>
        <a
          href={profile.socials.github.url}
          target="_blank"
          rel="noreferrer"
          className="text-xs font-medium text-neutral-500 transition hover:text-neutral-900"
        >
          @{username}
        </a>
      </div>

      {status === 'error' ? (
        <p className="mt-4 text-xs text-neutral-500">Aktivitas GitHub tidak bisa dimuat saat ini.</p>
      ) : (
        <>
          <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {statItems.map((item) => (
              <div key={item.label}>
                <dt className="text-[11px] text-neutral-500">{item.label}</dt>
                <dd className="mt-0.5 text-base font-semibold text-neutral-900">{item.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 overflow-x-auto pb-1">
            <div className="min-w-[640px]">
              <div className="relative h-4 pl-7 text-[10px] text-neutral-400">
                {monthColumns.map((col) => (
                  <span
                    key={`${col.label}-${col.index}`}
                    className="absolute top-0"
                    style={{ left: `calc(${col.index} * 13px + 1.75rem)` }}
                  >
                    {col.label}
                  </span>
                ))}
              </div>
              <div className="relative mt-3 flex gap-[3px]">
                <div className="mr-1 flex w-6 flex-col justify-between py-0.5 text-[10px] text-neutral-400">
                  {DAY_LABELS.map((day) => (
                    <span key={day}>{day}</span>
                  ))}
                </div>
                {weeks.map((week, wi) => (
                  <div key={wi} className="flex flex-col gap-[3px]">
                    {Array.from({ length: 7 }).map((_, di) => {
                      const day = week[di];
                      if (!day) return <span key={di} className="h-[10px] w-[10px]" />;
                      return (
                        <span
                          key={day.date}
                          title={`${day.count} kontribusi pada ${new Date(`${day.date}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`}
                          className={`h-[10px] w-[10px] rounded-[2px] ${LEVEL_CLASS[Math.min(day.level ?? 0, 4)]} ${status === 'loading' ? 'animate-pulse' : ''}`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-400">
            <span>{rangeLabel}</span>
            <span className="flex items-center gap-1.5">
              Sedikit
              {LEVEL_CLASS.map((cls, i) => (
                <span key={i} className={`h-[10px] w-[10px] rounded-[2px] ${cls}`} />
              ))}
              Banyak
            </span>
          </div>
        </>
      )}
    </div>
  );
}
