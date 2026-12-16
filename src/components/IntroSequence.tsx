import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePortfolio } from '../data/portfolioStore';

/** Name revealed by the intro curtain. */
const INTRO_NAME = 'AASRITH';

/** Choreography timings (ms) — deck lift, card flips, settle, name reveal, exit. */
const DECK_IN = 80;
const FIRST_FLIP = 760;
const FLIP_GAP = 320;
const SETTLE = 900;
const NAME_HOLD = 1150;
const EXIT = 760;

const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

type Phase = 'deck' | 'flipping' | 'settled' | 'named' | 'leaving';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function IntroSequence({ onDone }: { onDone?: () => void }) {
  const { content, resolveAssetUrl } = usePortfolio();
  const [phase, setPhase] = useState<Phase>('deck');
  const [flipped, setFlipped] = useState(0);
  const [hidden, setHidden] = useState(false);
  const timers = useRef<number[]>([]);
  const finishedRef = useRef(false);
  const previousOverflow = useRef<string>('');

  // Deck images: one cover per project, with the portrait as the closing card.
  const cards = useMemo(() => {
    const seen = new Set<string>();
    const urls: string[] = [];
    for (const project of content.projects) {
      const slide = project.slides.find((s) => Boolean(s.image));
      const url = resolveAssetUrl(slide?.image);
      if (url && !seen.has(url)) {
        seen.add(url);
        urls.push(url);
      }
      if (urls.length >= 4) break;
    }
    const closing =
      resolveAssetUrl(content.profile.aboutImage) ||
      resolveAssetUrl(content.profile.profilePhoto);
    if (closing && !seen.has(closing)) urls.push(closing);
    return urls.slice(0, 5);
  }, [content.projects, content.profile.aboutImage, content.profile.profilePhoto, resolveAssetUrl]);

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    setPhase('leaving');
    window.setTimeout(() => {
      document.body.style.overflow = previousOverflow.current;
      setHidden(true);
      onDone?.();
    }, EXIT);
  }, [onDone]);

  useEffect(() => {
    const body = document.body;
    previousOverflow.current = body.style.overflow;
    body.style.overflow = 'hidden';
    window.scrollTo(0, 0);

    const at = (delay: number, fn: () => void) => {
      timers.current.push(window.setTimeout(fn, delay));
    };

    if (prefersReducedMotion() || cards.length === 0) {
      setPhase('named');
      at(900, finish);
    } else {
      const flips = Math.max(cards.length - 1, 0);
      for (let i = 0; i < flips; i += 1) {
        at(FIRST_FLIP + i * FLIP_GAP, () => {
          setPhase('flipping');
          setFlipped(i + 1);
        });
      }
      const settleAt = FIRST_FLIP + flips * FLIP_GAP;
      at(settleAt, () => setPhase('settled'));
      at(settleAt + SETTLE * 0.55, () => setPhase('named'));
      at(settleAt + SETTLE * 0.55 + NAME_HOLD, finish);
    }

    return () => {
      timers.current.forEach((id) => window.clearTimeout(id));
      timers.current = [];
      body.style.overflow = previousOverflow.current;
    };
  }, [cards.length, finish]);

  useEffect(() => {
    const skip = () => finish();
    window.addEventListener('pointerdown', skip);
    window.addEventListener('keydown', skip);
    window.addEventListener('wheel', skip, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', skip);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('wheel', skip);
    };
  }, [finish]);

  if (hidden) return null;

  const upright = phase === 'settled' || phase === 'named' || phase === 'leaving';
  const nameOut = phase === 'named' || phase === 'leaving';
  const year = (content.meta?.updatedAt ?? '').slice(0, 4) || '2026';
  const role = content.profile.role || 'Creative Developer';

  return (
    <div
      data-testid="intro-sequence"
      role="status"
      aria-label={`${INTRO_NAME} portfolio intro`}
      className={`intro-root${phase === 'leaving' ? ' is-leaving' : ''}`}
    >
      <style>{`
        .intro-root {
          position: fixed;
          inset: 0;
          z-index: 200;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: clamp(18px, 3.4vh, 42px);
          padding: clamp(24px, 6vh, 72px) 24px;
          background: radial-gradient(circle at 50% 42%, #0A1613 0%, #040B09 72%);
          overflow: hidden;
          transition: opacity ${EXIT}ms ease, transform ${EXIT}ms ${EASE};
        }
        .intro-root.is-leaving {
          opacity: 0;
          transform: translateY(-3%);
          pointer-events: none;
        }
        .intro-stage {
          position: relative;
          flex: none;
          width: min(680px, 76vw);
          aspect-ratio: 16 / 10;
          perspective: 1400px;
          perspective-origin: 50% 40%;
        }
        .intro-card {
          position: absolute;
          inset: 0;
          border-radius: 26px;
          overflow: hidden;
          background: #0A1613;
          box-shadow: 0 46px 120px rgba(0, 0, 0, 0.62);
          transform-origin: 50% 100%;
          transition: transform 820ms ${EASE}, opacity 420ms ease, filter 820ms ease;
          will-change: transform, opacity;
        }
        .intro-card img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .intro-card::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(4, 11, 9, 0.5) 0%, rgba(4, 11, 9, 0.78) 100%);
          transition: opacity 900ms ease;
        }
        .intro-card.is-upright::after { opacity: 0; }
        .intro-meta {
          text-align: center;
          opacity: 0;
          transform: translateY(14px);
          transition: opacity 620ms ease 160ms, transform 620ms ${EASE} 160ms;
        }
        .intro-meta.is-on { opacity: 1; transform: translateY(0); }
        .intro-name {
          display: flex;
          justify-content: center;
          gap: clamp(1px, 0.4vw, 6px);
        }
        .intro-letter { overflow: hidden; display: block; line-height: 0.86; }
        .intro-letter > span {
          display: block;
          transform: translateY(110%);
          transition: transform 760ms ${EASE};
        }
        .intro-name.is-on .intro-letter > span { transform: translateY(0); }
        .intro-rule {
          position: absolute;
          left: 50%;
          bottom: clamp(16px, 4vh, 34px);
          width: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent, #10B981, transparent);
          transform: translateX(-50%);
          transition: width 900ms ${EASE} 120ms;
        }
        .intro-rule.is-on { width: min(520px, 62vw); }
        @media (prefers-reduced-motion: reduce) {
          .intro-card,
          .intro-letter > span,
          .intro-meta,
          .intro-rule {
            transition-duration: 1ms !important;
          }
        }
      `}</style>

      <h1
        className={`intro-name font-display${nameOut ? ' is-on' : ''}`}
        style={{
          fontWeight: 800,
          letterSpacing: '-0.045em',
          fontSize: 'clamp(2.6rem, 11vw, 9rem)',
          color: '#F8FAFC',
          margin: 0,
        }}
      >
        {INTRO_NAME.split('').map((letter, index) => (
          <span className="intro-letter" key={`${letter}-${index}`}>
            <span style={{ transitionDelay: `${index * 55}ms` }}>{letter}</span>
          </span>
        ))}
      </h1>

      <div className="intro-stage">
        {cards.map((src, index) => {
          const depth = index - flipped;
          const isTop = depth === 0;
          const isGone = depth < 0;
          const isLast = index === cards.length - 1;
          const uprightCard = upright && isLast;

          const transform = isGone
            ? 'translateY(-172%) rotateX(0deg) scale(1.06)'
            : uprightCard
              ? 'translateY(0) rotateX(0deg) scale(1)'
              : `translateY(${4 + depth * 5}%) rotateX(58deg) scale(${0.74 - depth * 0.05})`;

          return (
            <figure
              key={src}
              className={`intro-card${uprightCard ? ' is-upright' : ''}`}
              style={{
                transform,
                opacity: isGone ? 0 : phase === 'deck' && index > 0 ? 0.92 : 1,
                filter: isTop || uprightCard ? 'none' : 'brightness(0.72)',
                zIndex: cards.length - index,
                transitionDelay: phase === 'deck' ? `${DECK_IN + index * 60}ms` : '0ms',
              }}
            >
              <img src={src} alt="" aria-hidden="true" draggable={false} />
            </figure>
          );
        })}
      </div>


      <p
        className={`intro-meta font-mono${nameOut ? ' is-on' : ''}`}
        style={{
          fontSize: 'clamp(9px, 1.1vw, 11px)',
          letterSpacing: '0.28em',
          textTransform: 'uppercase',
          color: '#9EB5AE',
          margin: 0,
        }}
      >
        Portfolio <span style={{ color: '#10B981' }}>·</span> {year}{' '}
        <span style={{ color: '#10B981' }}>·</span> {role}
      </p>

      <span className={`intro-rule${nameOut ? ' is-on' : ''}`} aria-hidden="true" />
    </div>
  );
}
