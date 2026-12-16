import { ArrowRight, ArrowUpRight, Github } from 'lucide-react';
import type { PortfolioProject } from '../data/portfolioData';
import { usePortfolio } from '../data/portfolioStore';

interface ProjectCardProps {
  project: PortfolioProject;
  indexLabel?: string;
  aspectClass?: string;
  mediaParallaxRef?: React.RefObject<HTMLDivElement | null>;
  onSelect: (slug: string) => void;
}

function ProceduralProjectArt({ kind, title, monogramLetter }: { kind: NonNullable<PortfolioProject['proceduralArt']>; title: string; monogramLetter: string }) {
  if (kind === 'monogram') {
    return (
      <div className="relative w-full h-full bg-gradient-to-br from-[#06221B] via-[#071612] to-[#040B09] flex items-center justify-center overflow-hidden">
        <svg viewBox="0 0 640 420" className="w-full h-full" aria-label={title}>
          <defs>
            <radialGradient id="nocturneGlow" cx="50%" cy="50%" r="48%">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.88" />
              <stop offset="52%" stopColor="#059669" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#040B09" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="640" height="420" fill="#05100D" />
          <ellipse cx="320" cy="210" rx="190" ry="155" fill="url(#nocturneGlow)" />
          <text
            x="320"
            y="286"
            textAnchor="middle"
            fontSize="240"
            fontWeight="800"
            fontFamily="Bricolage Grotesque, sans-serif"
            fill="#064E3B"
            stroke="#34D399"
            strokeWidth="2.5"
            strokeOpacity="0.82"
          >
            {monogramLetter}
          </text>
          {Array.from({ length: 42 }).map((_, i) => {
            const angle = (i / 42) * Math.PI * 2;
            const radius = 108 + (i % 4) * 20;
            const cx = 320 + Math.cos(angle) * radius * 1.15;
            const cy = 210 + Math.sin(angle) * radius * 0.72;
            return (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r={i % 3 === 0 ? 3.5 : 2}
                fill={i % 5 === 0 ? '#F8FAFC' : i % 2 === 0 ? '#10B981' : '#059669'}
                fillOpacity={0.88}
              />
            );
          })}
        </svg>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-[#061310] flex items-center justify-center overflow-hidden">
      <svg viewBox="0 0 640 420" className="w-full h-full" aria-label={title}>
        <rect width="640" height="420" fill="#061310" />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const angle = (i / 6) * Math.PI * 2 - Math.PI / 6;
          const cx = 320 + Math.cos(angle) * 62;
          const cy = 210 + Math.sin(angle) * 62;
          return (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r="60"
              fill="none"
              stroke={i % 2 === 0 ? '#10B981' : '#34D399'}
              strokeOpacity="0.65"
              strokeWidth="1.75"
              strokeDasharray="4 6"
            />
          );
        })}
        <circle cx="320" cy="210" r="144" fill="none" stroke="#F8FAFC" strokeOpacity="0.16" strokeWidth="1" />
      </svg>
    </div>
  );
}

export function ProjectCard({
  project,
  indexLabel,
  aspectClass = 'aspect-[16/10]',
  mediaParallaxRef,
  onSelect,
}: ProjectCardProps) {
  const { content, resolveAssetUrl } = usePortfolio();
  const thumbnailUrl = resolveAssetUrl(project.thumbnail);
  const monogramLetter = content.profile.brandMark.trim().slice(0, 1).toUpperCase() || 'A';

  return (
    <article className="work-card group flex flex-col">
      <button
        type="button"
        onClick={() => onSelect(project.slug)}
        data-testid={`project-card-${project.slug}`}
        className="w-full text-left focus:outline-none cursor-pointer"
      >
        <div
          className={`relative w-full ${aspectClass} rounded-[22px] overflow-hidden bg-[#0A1613] border border-[#10B981]/16 transition-colors duration-300 group-hover:border-[#10B981]/50 shadow-[0_24px_60px_rgba(4,11,9,0.52)]`}
        >
          <div ref={mediaParallaxRef} className="w-full h-full will-change-transform">
            {thumbnailUrl ? (
              <img
                src={thumbnailUrl}
                alt={`${project.title} — ${project.summary}`}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
              />
            ) : project.proceduralArt ? (
              <div className="w-full h-full transition-transform duration-700 ease-out group-hover:scale-[1.04]">
                <ProceduralProjectArt kind={project.proceduralArt} title={project.title} monogramLetter={monogramLetter} />
              </div>
            ) : null}
          </div>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#34D399] to-transparent origin-center scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100 transition-transform duration-500 ease-out z-10"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040B09]/60 via-transparent to-transparent opacity-60 group-hover:opacity-30 transition-opacity duration-500"
          />
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#84A198]">
            {indexLabel ? `${indexLabel} · ` : ''}
            {project.category} · {project.year}
          </p>
          <p className="hidden sm:block font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#5D7870] truncate max-w-[48%]">
            {project.tags.slice(0, 3).join(' · ')}
          </p>
        </div>

        <div className="work-card-title-row mt-1.5">
          <span className="work-card-arrow text-[#10B981] flex items-center" aria-hidden="true">
            <ArrowRight className="w-5 h-5 stroke-[2.2]" />
          </span>
          <h3 className="font-display text-2xl sm:text-[1.85rem] font-medium tracking-[-0.025em] text-[#F8FAFC] group-hover:text-[#34D399] transition-colors">
            {project.title}
          </h3>
        </div>

        <p className="mt-1.5 text-sm text-[#94ABA4] leading-relaxed line-clamp-2 max-w-[54ch]">
          {project.summary}
        </p>
      </button>

      {/* Tech Stack + Direct Links Row */}
      <div className="mt-3.5 pt-3 border-t border-[#10B981]/12 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[11px] text-[#6B857D] truncate max-w-[65%]">
          {project.techStack.slice(0, 4).join(' · ')}
        </p>

        <div className="flex items-center gap-3.5 shrink-0">
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`${project.title} GitHub repository`}
              className="inline-flex items-center gap-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#8EA8A0] hover:text-[#10B981] transition-colors"
            >
              <Github className="w-3 h-3" aria-hidden="true" />
              <span>Code</span>
            </a>
          )}
          {project.liveUrl && !project.liveUrl.startsWith('#') && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`${project.title} live demo`}
              className="inline-flex items-center gap-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#34D399] hover:text-[#F8FAFC] transition-colors"
            >
              <span>Demo</span>
              <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
