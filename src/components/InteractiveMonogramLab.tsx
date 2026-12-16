import { useState } from 'react';
import { usePortfolio } from '../data/portfolioStore';
import { ScrollDepthReveal } from './ScrollDepthReveal';

/**
 * Capabilities & Craft Section:
 * Clean editorial 12-column split pairing the section statement on the left
 * with the interactive Capabilities & Stack index on the right.
 */
export function InteractiveMonogramLab() {
  const { content } = usePortfolio();
  const profile = content.profile;
  const skillGroups = content.skills;
  const sectionCopy = content.sections.skills;
  const [activeSkillId, setActiveSkillId] = useState<string>(skillGroups[0]?.id ?? '');
  const resolvedActiveId = skillGroups.some((g) => g.id === activeSkillId)
    ? activeSkillId
    : (skillGroups[0]?.id ?? '');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
      {/* Left: Editorial Heading & Craft Context */}
      <div className="lg:col-span-5">
        <ScrollDepthReveal variant="panel" columnIndex={0}>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#10B981]">
              {sectionCopy.eyebrow}
            </p>
            <h2 className="mt-3 font-editorial text-4xl sm:text-5xl font-normal tracking-[-0.025em] leading-[1.08] text-[#F8FAFC]">
              {profile.skillsHeading}
            </h2>
            <p className="mt-4 text-sm sm:text-[15px] text-[#94ABA4] leading-relaxed max-w-[42ch]">
              {profile.skillsSummary}
            </p>
          </div>
        </ScrollDepthReveal>
      </div>

      {/* Right: Interactive Capabilities & Stack Accordion */}
      <div className="lg:col-span-7 divide-y divide-[#10B981]/15 border-t border-b border-[#10B981]/15">
        {skillGroups.map((group) => {
          const isOpen = resolvedActiveId === group.id;
          return (
            <ScrollDepthReveal key={group.id} variant="subtle" columnIndex={1}>
              <div>
                <button
                  type="button"
                  onClick={() => setActiveSkillId(group.id)}
                  aria-expanded={isOpen}
                  className="w-full py-6 flex items-baseline justify-between gap-4 text-left group cursor-pointer"
                >
                  <div className="flex items-baseline gap-5">
                    <span className="font-mono text-xs text-[#10B981] tabular-nums">
                      {group.index}
                    </span>
                    <span
                      className={`font-display text-xl sm:text-2xl font-medium tracking-[-0.02em] transition-colors ${
                        isOpen ? 'text-[#F8FAFC]' : 'text-[#8EA8A0] group-hover:text-[#F8FAFC]'
                      }`}
                    >
                      {group.title}
                    </span>
                  </div>
                  <span className="font-mono text-xs text-[#5E7870]">
                    {isOpen ? '—' : '+'}
                  </span>
                </button>

                {isOpen && (
                  <div className="pb-6 pl-10 space-y-3">
                    <p className="text-sm sm:text-[15px] text-[#B5C9C2] leading-relaxed max-w-[56ch]">
                      {group.description}
                    </p>
                    <p className="font-mono text-[11.5px] text-[#34D399] tracking-wide">
                      {group.items.join(' · ')}
                    </p>
                  </div>
                )}
              </div>
            </ScrollDepthReveal>
          );
        })}
      </div>
    </div>
  );
}
