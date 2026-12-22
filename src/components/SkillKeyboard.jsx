import { Suspense, lazy, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import SectionHeader from './SectionHeader';
import { skills } from '../data/skills';
import SkillBadges from './SkillBadges';
import { useLang } from '../lang';

const SkillKeyboardScene = lazy(() => import('./SkillKeyboardScene'));

function KeyboardFallback() {
  return (
    <div
      className="grid h-[360px] place-items-center rounded-2xl border border-neutral-200 bg-canvas sm:h-[500px] md:h-[640px]"
      aria-hidden="true"
    >
      <div className="grid grid-cols-6 gap-2 opacity-30">
        {skills.map((skill) => (
          <div key={skill.name} className="aspect-square rounded-lg bg-white" />
        ))}
      </div>
    </div>
  );
}

export default function SkillKeyboard() {
  const { t } = useLang();
  const [activeSkill, setActiveSkill] = useState(skills[0]);
  const [view, setView] = useState('list'); // 'list' = badge, 'fun' = keyboard 3D
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { amount: 0.3, margin: '-8% 0px -10% 0px' });
  const shouldMountScene = useInView(sectionRef, { margin: '600px 0px 600px 0px' });

  const openFun = () => {
    setActiveSkill(skills[0]);
    setView('fun');
  };

  return (
    <section ref={sectionRef} id="skills" className="px-4 py-16 sm:px-5 md:px-8 md:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          eyebrow={t.skills.eyebrow}
          title={t.skills.title}
          description={view === 'fun' ? t.skills.description : t.skills.descriptionList}
        />

        {view === 'fun' && (
          <div className="mb-4">
            <button
              type="button"
              onClick={() => setView('list')}
              className="rounded-full border border-neutral-200 px-4 py-1.5 text-xs font-semibold text-neutral-600 transition hover:border-neutral-400"
            >
              {t.skills.backToList}
            </button>
          </div>
        )}

        <div className="grid items-center gap-8 lg:grid-cols-[1fr_320px]">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
          >
            {view === 'list' ? (
              <SkillBadges activeSkill={activeSkill} onActivate={setActiveSkill} onExplore={openFun} />
            ) : shouldMountScene ? (
              <Suspense fallback={<KeyboardFallback />}>
                <SkillKeyboardScene skills={skills} onActivate={setActiveSkill} visible={isInView} />
              </Suspense>
            ) : (
              <KeyboardFallback />
            )}
          </motion.div>

          <motion.aside
            className="rounded-2xl border border-neutral-200 bg-panel p-6"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            aria-live="polite"
          >
            <div
              className="grid h-20 w-20 place-items-center rounded-xl bg-surface"
              style={{ color: activeSkill.color }}
            >
              <activeSkill.icon className="text-4xl" aria-hidden="true" />
            </div>
            <h3 className="mt-6 text-2xl font-black text-neutral-900">{activeSkill.name}</h3>
            <p className="mt-3 leading-7 text-neutral-500">{activeSkill.description}</p>
          </motion.aside>
        </div>
      </div>
    </section>
  );
}