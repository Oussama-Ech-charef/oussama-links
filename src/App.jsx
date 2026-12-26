import { useEffect, useRef, useState } from 'react';
import { profile } from './data/profile.mjs';
import ThemeToggle from './components/ThemeToggle.jsx';
import ParticleBackground from './components/ParticleBackground.jsx';
import ProfileCard from './components/ProfileCard.jsx';
import SocialLinks from './components/SocialLinks.jsx';
import ActionLinks from './components/ActionLinks.jsx';
import ChatLauncher from './components/ChatLauncher.jsx';
import useTheme from './hooks/useTheme.js';
import useMotionEffects from './hooks/useMotionEffects.js';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [chatOpen, setChatOpen] = useState(false);
  const cardRef = useRef(null);
  useMotionEffects(cardRef);

  useEffect(() => {
    const syncPaused = () => {
      document.body.classList.toggle('animations-paused', document.hidden || chatOpen);
    };
    syncPaused();
    document.addEventListener('visibilitychange', syncPaused);
    return () => {
      document.removeEventListener('visibilitychange', syncPaused);
      document.body.classList.remove('animations-paused');
    };
  }, [chatOpen]);

  return <>
    <div className="bg-grid" aria-hidden="true"/>
    <div className="glow-orb glow-orb--top" aria-hidden="true"/>
    <div className="glow-orb glow-orb--bottom" aria-hidden="true"/>
    <div id="cursor-dot" aria-hidden="true"/>
    <div id="cursor-ring" aria-hidden="true"/>
    <main className="page-wrapper relative z-[1] flex min-h-screen w-full items-center justify-center px-4 py-8 sm:px-6 sm:py-10">
      <div className="content-container term-reveal mx-auto w-full max-w-[1200px]">
        <section ref={cardRef} id="tilt-card" className="glass-card relative mx-auto w-full px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
          <div className="corner-tl" aria-hidden="true"/>
          <div className="corner-br" aria-hidden="true"/>
          <div className="term-window-bar">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-[#d41111]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#f59e0b]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#22c55e]" />
              </div>
              <span className="truncate text-left">
                <span className="text-[var(--accent)]">&gt;_</span> root@oussama:~$ ./initialize_portfolio.sh
              </span>
            </div>
            <span className="inline-flex shrink-0 items-center gap-2 text-[10px] uppercase tracking-[0.08em] text-[var(--accent-green)]">
              <span className="term-led term-led--green" aria-hidden="true"/>
              ONLINE
            </span>
          </div>
          <div className="card-grid grid w-full grid-cols-1 items-start gap-8 lg:grid-cols-[420px_1fr] lg:gap-10">
            <div className="card-col-left flex flex-col items-stretch lg:border-r lg:border-[var(--border-subtle)] lg:pr-10">
              <ProfileCard profile={profile}/>
              <SocialLinks links={profile.socialLinks}/>
            </div>
            <ActionLinks links={profile.actionLinks}/>
          </div>
        </section>
        <footer className="main-footer relative z-[2] mt-8 pb-24 text-center md:pb-6">
          <div className="footer-divider mx-auto mb-4 h-0.5 w-[60px] bg-[var(--accent)]"/>
          <div className="footer-content flex flex-col items-center gap-1 font-mono text-[11px] uppercase tracking-[0.08em]">
            <p className="m-0">&copy; 2026 <span className="footer-name font-bold text-[var(--accent)]">OUSSAMA ECH-CHAREF</span> // SYSTEM ONLINE</p>
          </div>
        </footer>
      </div>
    </main>
    <ChatLauncher onOpenChange={setChatOpen}/>
  </>;
}
