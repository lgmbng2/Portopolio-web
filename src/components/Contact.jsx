import { FaGithub, FaInstagram, FaLinkedin } from 'react-icons/fa';
import { FiMail } from 'react-icons/fi';
import { motion } from 'framer-motion';
import SectionHeader from './SectionHeader';
import { profile } from '../data/profile';

const channels = [
  { key: 'email', label: 'Email', value: profile.email, href: `mailto:${profile.email}`, Icon: FiMail },
  {
    key: 'github',
    label: 'GitHub',
    value: profile.socials.github.username,
    href: profile.socials.github.url,
    Icon: FaGithub,
  },
  {
    key: 'instagram',
    label: 'Instagram',
    value: profile.socials.instagram.username,
    href: profile.socials.instagram.url,
    Icon: FaInstagram,
  },
  {
    key: 'linkedin',
    label: 'LinkedIn',
    value: profile.socials.linkedin.username,
    href: profile.socials.linkedin.url,
    Icon: FaLinkedin,
  },
];

export default function Contact() {
  return (
    <section id="contact" className="px-4 py-10 sm:px-5 md:px-8 md:py-12">
      <div className="mx-auto max-w-4xl">
        <SectionHeader
          title="Mari terhubung."
          description="Paling cepat lewat email. GitHub, Instagram, dan LinkedIn juga aktif kalau mau lihat kode atau terhubung profesional."
        />

        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {channels.map(({ key, label, value, href, Icon }, index) => (
            <motion.li
              key={key}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.45, delay: index * 0.07, ease: 'easeOut' }}
            >
              <a
                href={href}
                target={key === 'email' ? undefined : '_blank'}
                rel="noreferrer"
                className="group relative flex h-full min-h-[9.5rem] flex-col justify-between gap-8 overflow-hidden rounded-2xl border border-neutral-200 p-6 transition-colors hover:border-neutral-300 hover:bg-white sm:min-h-[11rem] sm:p-7"
              >
                <Icon
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-5 -right-4 h-28 w-28 text-neutral-900 opacity-[0.06] transition-opacity duration-300 group-hover:opacity-[0.1] sm:h-32 sm:w-32"
                />
                <span className="relative flex items-center gap-2 text-sm text-neutral-500">
                  <Icon className="text-neutral-500" aria-hidden="true" />
                  {label}
                </span>
                <span className="relative break-all text-sm font-semibold text-neutral-900 group-hover:text-neutral-700">
                  {value}
                </span>
              </a>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}