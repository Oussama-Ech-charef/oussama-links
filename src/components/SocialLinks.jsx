import SiteIcon from './SiteIcons.jsx';

export default function SocialLinks({ links }) {
  return <nav aria-label="Social links" className="social-orbs order-3 mt-0 flex justify-center gap-6 lg:mt-8 lg:gap-[1.8rem]">
    {links.map((link) => <a key={link.id} href={link.href} aria-label={link.label} target={link.external ? '_blank' : undefined} rel={link.external ? 'noopener noreferrer' : undefined} className={`orb magnetic social-${link.id} relative flex h-[55px] w-[55px] items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--glass)] transition lg:h-[65px] lg:w-[65px]`}>
      <span className="neon-pulse" aria-hidden="true"/><SiteIcon name={link.icon} className="h-6 w-6 lg:h-7 lg:w-7"/>
    </a>)}
  </nav>;
}
