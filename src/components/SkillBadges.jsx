import { useMemo, useState } from 'react';
import { skills } from '../data/skills';
import { useLang } from '../lang';

const CATEGORIES = [
  { key: 'all', label: (t) => t.skills.all, test: () => true },
  { key: 'utama', label: (t) => t.skills.main, test: (s) => s.primary },
  { key: 'frontend', label: (t) => t.skills.frontend, test: (s) => s.category === 'frontend' },
  { key: 'backend', label: (t) => t.skills.backend, test: (s) => s.category === 'backend' },
  { key: 'database', label: (t) => t.skills.database, test: (s) => s.category === 'database' },
  { key: 'tools', label: (t) => t.skills.tools, test: (s) => s.category === 'tools' },
];

// Tampilan daftar badge dengan filter kategori, tanpa 3D.
// onExplore dipanggil saat semua skill pada kategori "Semua" sudah pernah
// diklik / di-hover (sekali per mount).
export default function SkillBadges({ activeSkill, onActivate, onExplore }) {
  const { t } = useLang();
  const [category, setCategory] = useState('all');
  const [seen, setSeen] = useState(() => new Set());
  const visible = useMemo(() => {
    const cat = CATEGORIES.find((c) => c.key === category) ?? CATEGORIES[0];
    return skills.filter(cat.test);
  }, [category]);

  const markSeen = (skill) => {
    onActivate(skill);
    setSeen((prev) => {
      if (prev.has(skill.name)) return prev;
      const next = new Set(prev);
      next.add(skill.name);
      if (next.size === skills.length && onExplore) onExplore();
      return next;
    });
  };

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const count = skills.filter(cat.test).length;
          const active = cat.key === category;
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => setCategory(cat.key)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-neutral-900 text-white'
                  : 'border border-neutral-200 bg-neutral-100 text-neutral-700 hover:border-neutral-300'
              }`}
            >
              {cat.label(t)}
              <span
                className={`rounded-full px-1.5 text-[10px] ${
                  active ? 'bg-white/20 text-white' : 'bg-neutral-200 text-neutral-600'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <ul className="mt-5 flex flex-wrap gap-2">
        {visible.map((skill) => {
          const Icon = skill.icon;
          const active = activeSkill.name === skill.name;
          return (
            <li key={skill.name}>
              <button
                type="button"
                onClick={() => markSeen(skill)}
                onMouseEnter={() => markSeen(skill)}
                className={`inline-flex items-center gap-2 rounded-lg border bg-white px-3 py-2 text-sm font-medium transition ${
                  active
                    ? 'border-neutral-900 text-neutral-900 shadow-sm'
                    : 'border-neutral-200 text-neutral-700 hover:border-neutral-400'
                }`}
              >
                <Icon className="text-base" style={{ color: skill.color }} aria-hidden="true" />
                {skill.name}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
