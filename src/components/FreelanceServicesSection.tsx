import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { ServiceItem } from '../data/portfolioData';
import { usePortfolio } from '../data/portfolioStore';
import { ScrollDepthReveal } from './ScrollDepthReveal';

interface FreelanceServicesSectionProps {
  services: ServiceItem[];
  onRequestProposal: (serviceTitle?: string) => void;
}

interface KineticServiceCardProps {
  service: ServiceItem;
  index: number;
  prefersReduced: boolean;
  cardCtaLabel: string;
  onSelectService: (serviceTitle: string) => void;
}

function KineticServiceCard({
  service,
  index,
  prefersReduced,
  cardCtaLabel,
  onSelectService,
}: KineticServiceCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const animStateRef = useRef({
    targetRx: 0,
    targetRy: 0,
    targetY: 0,
    targetGx: 120,
    targetGy: 90,
    rx: 0,
    ry: 0,
    y: 0,
    gx: 120,
    gy: 90,
    rafId: 0,
    active: false,
  });
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const state = animStateRef.current;
    return () => {
      if (state.rafId) cancelAnimationFrame(state.rafId);
    };
  }, []);

  const stepSpring = () => {
    const s = animStateRef.current;
    const ease = 0.15;
    s.rx += (s.targetRx - s.rx) * ease;
    s.ry += (s.targetRy - s.ry) * ease;
    s.y += (s.targetY - s.y) * ease;
    s.gx += (s.targetGx - s.gx) * 0.2;
    s.gy += (s.targetGy - s.gy) * 0.2;

    if (cardRef.current) {
      cardRef.current.style.transform = `perspective(1000px) translate3d(0, ${s.y.toFixed(2)}px, 0) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg)`;
    }
    if (glowRef.current) {
      glowRef.current.style.transform = `translate3d(${s.gx.toFixed(1)}px, ${s.gy.toFixed(1)}px, 0)`;
    }

    const settled =
      !s.active &&
      Math.abs(s.rx) < 0.02 &&
      Math.abs(s.ry) < 0.02 &&
      Math.abs(s.y) < 0.05;

    if (settled) {
      s.rx = 0;
      s.ry = 0;
      s.y = 0;
      s.rafId = 0;
      if (cardRef.current) {
        cardRef.current.style.transform = '';
      }
      return;
    }

    s.rafId = requestAnimationFrame(stepSpring);
  };

  const ensureLoop = () => {
    if (!animStateRef.current.rafId && !prefersReduced) {
      animStateRef.current.rafId = requestAnimationFrame(stepSpring);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    const nx = relX / Math.max(1, rect.width) - 0.5;
    const ny = relY / Math.max(1, rect.height) - 0.5;

    const s = animStateRef.current;
    s.active = true;
    s.targetRx = -ny * 6.5;
    s.targetRy = nx * 6.5;
    s.targetY = -6;
    s.targetGx = relX - 140;
    s.targetGy = relY - 140;
    ensureLoop();
  };

  const handlePointerEnter = () => {
    setIsHovered(true);
    if (!prefersReduced) {
      animStateRef.current.active = true;
      animStateRef.current.targetY = -6;
      ensureLoop();
    }
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    const s = animStateRef.current;
    s.active = false;
    s.targetRx = 0;
    s.targetRy = 0;
    s.targetY = 0;
    ensureLoop();
  };

  return (
    <ScrollDepthReveal variant="card" columnIndex={index % 2} className="h-full">
      <article
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        data-testid={`service-card-${service.id}`}
        className="group relative h-full rounded-[22px] bg-[#0A1613] border border-[#10B981]/20 hover:border-[#10B981]/55 p-7 flex flex-col justify-between gap-6 overflow-hidden transition-colors duration-300 shadow-[0_18px_50px_rgba(4,11,9,0.45)] will-change-transform"
      >
        {/* GPU-composited cursor-tracked emerald glow orb */}
        {!prefersReduced && (
          <div
            ref={glowRef}
            aria-hidden="true"
            style={{
              opacity: isHovered ? 1 : 0,
              transition: 'opacity 260ms ease-out',
            }}
            className="pointer-events-none absolute top-0 left-0 w-[280px] h-[280px] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.24)_0%,rgba(5,150,105,0.09)_46%,transparent_72%)] z-0 will-change-transform"
          />
        )}

        {/* Sweeping top edge luminous emerald beam */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#34D399] to-transparent origin-center scale-x-0 group-hover:scale-x-100 group-focus-within:scale-x-100 transition-transform duration-500 ease-out"
        />

        <div className="relative z-10">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-xs text-[#10B981] tabular-nums inline-block transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#34D399]">
              {service.index}
            </span>
            <span
              aria-hidden="true"
              className="h-px flex-1 max-w-[48px] bg-[#10B981]/20 origin-right scale-x-50 group-hover:scale-x-100 group-hover:bg-[#10B981]/60 transition-transform duration-300"
            />
          </div>

          <h3 className="mt-4 font-display text-xl font-semibold text-[#F8FAFC] transition-colors duration-200 group-hover:text-white">
            {service.title}
          </h3>
          <p className="mt-2.5 text-sm text-[#94ABA4] leading-relaxed group-hover:text-[#B7CCC5] transition-colors duration-200">
            {service.description}
          </p>
        </div>

        <div className="relative z-10 space-y-5">
          <ul className="pt-4 border-t border-[#10B981]/14 space-y-2 font-mono text-[11.5px] text-[#34D399]">
            {service.deliverables.map((deliverable, dIdx) => (
              <li
                key={deliverable}
                style={{
                  transitionDelay: prefersReduced ? '0ms' : `${dIdx * 45}ms`,
                }}
                className="flex items-center gap-2 transition-transform duration-300 ease-out group-hover:translate-x-1.5"
              >
                <span
                  aria-hidden="true"
                  className="text-[#10B981] transition-colors duration-200 group-hover:text-[#34D399]"
                >
                  —
                </span>
                <span>{deliverable}</span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => onSelectService(service.title)}
            data-testid={`service-inquire-${service.id}`}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.15em] text-[#8EA8A0] hover:text-[#34D399] group-hover:text-[#10B981] transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:text-[#34D399]"
          >
            <span>{cardCtaLabel}</span>
            <ArrowUpRight
              className="w-3.5 h-3.5 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </article>
    </ScrollDepthReveal>
  );
}

export function FreelanceServicesSection({
  services,
  onRequestProposal,
}: FreelanceServicesSectionProps) {
  const { content } = usePortfolio();
  const copy = content.sections.services;
  const sectionRef = useRef<HTMLElement>(null);
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  if (services.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      id="freelance-services"
      data-testid="freelance-services-section"
      className="relative py-20 sm:py-24 px-5 sm:px-10 max-w-[1360px] mx-auto overflow-hidden border-t border-[#10B981]/18"
    >
      {/* Ambient subtle Emerald Tech depth glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-8 w-[420px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.09)_0%,rgba(6,78,59,0.03)_50%,transparent_75%)]"
      />

      <ScrollDepthReveal variant="subtle" columnIndex={0}>
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#10B981]">
              {copy.eyebrow}
            </p>
            <h2 className="mt-3 font-editorial text-3xl sm:text-4xl lg:text-[2.85rem] font-normal tracking-[-0.025em] leading-[1.08] text-[#F8FAFC]">
              {copy.heading}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onRequestProposal()}
            className="btn-kinetic px-6 py-3 bg-[#10B981] text-[#040B09] font-semibold cursor-pointer self-start md:self-auto"
          >
            <span>{copy.requestProposalCta}</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </ScrollDepthReveal>

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6">
        {services.map((srv, idx) => (
          <KineticServiceCard
            key={srv.id}
            service={srv}
            index={idx}
            prefersReduced={prefersReduced}
            cardCtaLabel={copy.cardCta}
            onSelectService={(title) => onRequestProposal(title)}
          />
        ))}
      </div>
    </section>
  );
}
