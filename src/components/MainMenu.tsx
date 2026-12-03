import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Target, Users, TrendingUp, Trophy, Award, Dumbbell, Medal, Shield, RotateCcw, ClipboardList, Play, Plus,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTenant } from '../context/TenantContext';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { api } from '../services/api';
import ReportActions from './bugReport/ReportActions';
import SyncStatus from './sync/SyncStatus';
import { getLocalGameSummaries } from '../utils/gameStorage';
import { enterDrop, staggerChild, springSpatialFast } from '../utils/motion';
import { loadLastGameSettings } from '../utils/matchSetup';
import InstallCard from '../pwa/InstallCard';
import { ruleTags } from '../utils/checkRules';
import PremiumLock from './plan/PremiumLock';
import OnboardingCard from './onboarding/OnboardingCard';
import { Icon } from './icons';
import { lastTileSpan } from '../utils/tileSpan';
import type { IconName } from './icons/paths';

/** M3 tonal presets — full class strings (Tailwind JIT can't see interpolated names). */
type Tone = 'primary' | 'secondary' | 'tertiary' | 'success' | 'error';
const TONE_CHIP: Record<Tone, string> = {
  primary: 'bg-primary-container text-on-primary-container',
  secondary: 'bg-secondary-container text-on-secondary-container',
  tertiary: 'bg-tertiary-container text-on-tertiary-container',
  success: 'bg-success-container text-on-success-container',
  error: 'bg-error-container text-on-error-container',
};

type MenuItem = {
  title: string;
  /** A lucide component or a glyph of the app's own set (game modes). */
  icon: typeof Target | IconName;
  description: string;
  onClick: () => void;
  tone: Tone;
  /** Shown as a "Beta" label — works partly, not finished. */
  beta?: boolean;
  /** Premium-only (0.49.0): a free account sees the lock; the screen explains. */
  premium?: boolean;
};


/**
 * The home screen.
 *
 * It used to be 17 tiles of equal weight with the dashboard first; starting the
 * usual 501 against the usual opponent took about seven taps plus the spinner.
 * Now the one thing people come for — play again — is a single large button,
 * a paused game sits right next to it, and the rest is grouped.
 */
const MainMenu: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { storage } = useTenant();
  const { user, plan } = useAuth();
  const { players } = usePlayer();

  const [resumableMatchCount, setResumableMatchCount] = useState(0);
  useEffect(() => {
    const localCount = getLocalGameSummaries().length;
    api.matches.getResumable()
      .then((data: unknown) => setResumableMatchCount((data as unknown[]).length + localCount))
      .catch(() => setResumableMatchCount(localCount));
  }, []);


  // The pairing and settings of the last X01 match — the rematch button.
  const lastPlayers = useMemo(() => {
    const ids = storage?.get<string[]>('lastPlayerIds', []) ?? [];
    return ids.map(id => players.find(p => p.id === id)).filter(Boolean) as typeof players;
  }, [storage, players]);
  const last = loadLastGameSettings();
  const settingsLine = [
    last.startScore,
    ...ruleTags(last).map(tag => t(tag.key)),
    (last.setsToWin ?? 1) > 1
      ? t('home.first_to_sets', { count: last.setsToWin })
      : t('home.first_to_legs', { count: last.legsToWin }),
  ].filter(Boolean).join(' · ');

  const sections: Array<{ id: string; title: string; items: MenuItem[] }> = [
    {
      id: 'play',
      title: t('home.section_play'),
      items: [
        // 0.38.0: one tone per kind — play primary, practice secondary, review
        // tertiary — and every game mode its own glyph (four shared the target).
        { title: t('menu.cricket'), icon: 'cricket', description: t('menu.cricket_desc'), onClick: () => navigate('/cricket'), tone: 'primary' },
        { title: t('menu.around_the_clock'), icon: 'clock', description: t('menu.around_the_clock_desc'), onClick: () => navigate('/around-the-clock'), tone: 'primary' },
        { title: t('menu.shanghai'), icon: 'dart', description: t('menu.shanghai_desc'), onClick: () => navigate('/shanghai'), tone: 'primary' },
        { title: t('menu.training'), icon: Dumbbell, description: t('menu.training_desc'), onClick: () => navigate('/training'), tone: 'secondary' },
        { title: t('menu.tournaments'), icon: Trophy, description: t('menu.tournaments_desc'), onClick: () => navigate('/tournament'), tone: 'primary', premium: true },
        { title: t('menu.online_multiplayer'), icon: 'globe', description: t('menu.online_multiplayer_desc'), onClick: () => navigate('/online'), tone: 'primary', premium: true },
      ],
    },
    {
      id: 'review',
      title: t('home.section_review'),
      items: [
        { title: t('menu.dashboard'), icon: TrendingUp, description: t('menu.dashboard_desc'), onClick: () => navigate('/dashboard'), tone: 'tertiary' },
        { title: t('menu.match_history'), icon: ClipboardList, description: t('menu.match_history_desc'), onClick: () => navigate('/match-history'), tone: 'tertiary' },
        { title: t('menu.leaderboard'), icon: Medal, description: t('menu.leaderboard_desc'), onClick: () => navigate('/leaderboard'), tone: 'tertiary' },
        { title: t('menu.global_leaderboard'), icon: Trophy, description: t('menu.global_leaderboard_desc'), onClick: () => navigate('/global-leaderboard'), tone: 'tertiary' },
        { title: t('menu.achievements'), icon: Award, description: t('menu.achievements_desc'), onClick: () => navigate('/achievements'), tone: 'tertiary' },
      ],
    },
  ];
  if (user?.isAdmin) {
    sections.push({
      id: 'admin',
      title: t('home.section_admin'),
      items: [{ title: t('menu.admin_panel'), icon: Shield, description: t('menu.admin_panel_desc'), onClick: () => navigate('/admin'), tone: 'error' }],
    });
  }

  let staggerIndex = 0;

  return (
    <div className="min-h-dvh p-4 md:p-8 gradient-mesh">
      <a
        href="#main-menu"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-4 focus:bg-primary-container focus:text-on-primary-container focus:rounded-m3-md"
      >
        {t('home.skip_to_content')}
      </a>
      <div className="max-w-6xl mx-auto" id="main-menu">
        <motion.header {...enterDrop} className="flex items-center justify-between gap-3 mb-6">
          <h1 className="m3-headline-medium m3-emphasized text-on-surface truncate">
            {t('common.app_name')}
          </h1>
          <div className="flex items-center gap-2 shrink-0">
            <SyncStatus />
            <ReportActions layout="header" className="md:hidden" />
          </div>
        </motion.header>

        <OnboardingCard />
        <InstallCard />

        {/* Primary actions: play again, continue */}
        <div className={`grid gap-4 mb-4 ${resumableMatchCount > 0 ? 'md:grid-cols-[2fr_1fr]' : ''}`}>
          <motion.button
            {...staggerChild(staggerIndex++)}
            whileHover={{ y: -2, scale: 1.005 }}
            whileTap={{ scale: 0.98 }}
            transition={springSpatialFast}
            onClick={() => navigate(lastPlayers.length > 0 ? '/game?new=1&quick=1' : '/game?new=1')}
            className="sotd-hero-cta m3-state-layer text-left p-6 rounded-m3-xl bg-primary text-on-primary shadow-m3-2 relative overflow-hidden"
          >
            {/* Subtle decorative dartboard-ring watermark — purely atmospheric */}
            <svg
              aria-hidden="true"
              viewBox="0 0 160 160"
              className="pointer-events-none absolute -right-8 -bottom-10 w-44 h-44 opacity-15"
              fill="none"
              stroke="currentColor"
            >
              <circle cx="80" cy="80" r="68" strokeWidth="2" />
              <circle cx="80" cy="80" r="46" strokeWidth="1.5" />
              <circle cx="80" cy="80" r="24" strokeWidth="1.5" />
              <circle cx="80" cy="80" r="7" fill="currentColor" stroke="none" />
              <line x1="80" y1="8" x2="80" y2="152" strokeWidth="1" />
              <line x1="8" y1="80" x2="152" y2="80" strokeWidth="1" />
            </svg>
            <span className="flex items-center gap-5">
              <span className="sotd-icon-badge shrink-0 w-16 h-16 rounded-m3-lg bg-[color-mix(in_srgb,var(--m3-on-primary)_16%,transparent)] grid place-items-center">
                <Play size={32} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block m3-headline-small m3-emphasized">
                  {lastPlayers.length > 0 ? t('home.rematch') : t('home.new_game')}
                </span>
                <span className="block m3-body-large truncate">
                  {lastPlayers.length > 0 ? lastPlayers.map(p => p.name).join(' vs. ') : t('menu.quick_match_desc')}
                </span>
                <span className="block m3-label-large mt-1">{settingsLine}</span>
              </span>
            </span>
          </motion.button>

          {resumableMatchCount > 0 && (
            <motion.button
              {...staggerChild(staggerIndex++)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={springSpatialFast}
              onClick={() => navigate('/resume')}
              className="m3-state-layer text-left p-6 rounded-m3-xl bg-success-container text-on-success-container shadow-m3-1"
            >
              <span className="flex items-center gap-4">
                <RotateCcw size={28} aria-hidden="true" />
                <span>
                  <span className="block m3-title-large font-semibold">{t('resume.menu_title')}</span>
                  <span className="block m3-body-medium">{t('resume.menu_desc', { count: resumableMatchCount })}</span>
                </span>
              </span>
            </motion.button>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {lastPlayers.length > 0 && (
            <button
              type="button"
              onClick={() => navigate('/game?new=1')}
              className="m3-state-layer inline-flex items-center gap-2 min-h-[40px] px-4 rounded-m3-full border border-outline text-on-surface m3-label-large"
            >
              <Plus size={18} aria-hidden="true" />
              {t('home.new_setup')}
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate('/players')}
            className="m3-state-layer inline-flex items-center gap-2 min-h-[40px] px-4 rounded-m3-full border border-outline text-on-surface m3-label-large"
          >
            <Users size={18} aria-hidden="true" />
            {t('menu.players')}
          </button>
        </div>

        {sections.map(section => (
          <section key={section.id} className="mb-8" aria-labelledby={`sec-${section.id}`}>
            <h2 id={`sec-${section.id}`} className="flex items-center gap-2.5 m3-title-medium text-on-surface-variant mb-3">
              <span aria-hidden="true" className="w-1.5 h-4 rounded-m3-full bg-primary shrink-0" />
              {section.title}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {section.items.map((item, i) => {
                const LucideIcon = typeof item.icon === 'string' ? null : item.icon;
                return (
                  <motion.button
                    key={item.title}
                    {...staggerChild(Math.min(staggerIndex++, 10))}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    transition={springSpatialFast}
                    onClick={item.onClick}
                    className={`m3-card m3-elevated m3-interactive m3-state-layer text-left p-4 relative overflow-hidden ${
                      i === section.items.length - 1 ? lastTileSpan(section.items.length) : ''
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`sotd-icon-badge flex-shrink-0 w-12 h-12 rounded-m3-lg flex items-center justify-center ${TONE_CHIP[item.tone]}`}>
                        {LucideIcon
                          ? <LucideIcon size={24} aria-hidden="true" />
                          : <Icon name={item.icon as IconName} size={24} />}
                      </div>
                      <div className="min-w-0">
                        <h3 className="m3-title-medium text-on-surface flex items-center gap-2 min-w-0">
                          <span className="truncate">{item.title}</span>
                          {item.premium && plan !== 'premium' && <PremiumLock />}
                          {item.beta && (
                            <span className="shrink-0 m3-label-small px-2 py-0.5 rounded-m3-full bg-secondary-container text-on-secondary-container">
                              {t('common.beta')}
                            </span>
                          )}
                        </h3>
                        <p className="m3-body-medium text-on-surface-variant line-clamp-2">{item.description}</p>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

    </div>
  );
};

export default MainMenu;
