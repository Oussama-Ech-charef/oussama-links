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
    <ParticleBackground paused={chatOpen}/>
    <div id="cursor-dot" aria-hidden="true"/><div id="cursor-ring" aria-hidden="true"/>
    <ThemeToggle theme={theme} onToggle={toggleTheme}/>
    <main className="page-wrapper relative z-[1] flex min-h-screen items-center justify-center px-5 py-10 [perspective:1200px]">
      <div className="content-container w-full max-w-[480px] md:max-w-[700px] lg:max-w-[1200px]">
        <section ref={cardRef} id="tilt-card" className="glass-card relative rounded-[40px] px-6 py-10 text-center shadow-[var(--card-shadow)] lg:px-[4.5rem] lg:py-[4.5rem]">
          <div className="card-glow" aria-hidden="true"/>
          <div className="card-grid flex w-full flex-col items-center lg:grid lg:grid-cols-[520px_1fr] lg:items-center lg:gap-16">
            <div className="card-col-left contents lg:flex lg:flex-col lg:items-center lg:justify-center lg:border-r lg:border-[var(--glass-border)] lg:pr-16">
              <ProfileCard profile={profile}/>
              <SocialLinks links={profile.socialLinks}/>
            </div>
            <ActionLinks links={profile.actionLinks}/>
          </div>
        </section>
        <footer className="main-footer relative z-[2] mt-12 pb-24 text-center md:pb-8">
          <div className="footer-divider mx-auto mb-6 h-0.5 w-[60px] rounded bg-[var(--accent)] opacity-30"/>
          <div className="footer-content flex flex-col items-center gap-2.5 text-[.85rem] tracking-[.5px] opacity-60"><p>© 2026 Developed by <span className="footer-name font-bold text-[var(--accent)]">Oussama Ech-charef</span></p></div>
        </footer>
      </div>
    </main>
    <ChatLauncher onOpenChange={setChatOpen}/>
  </>;
}
