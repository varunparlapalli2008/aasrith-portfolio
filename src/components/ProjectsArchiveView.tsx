import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { ProjectCategory } from '../data/portfolioData';
import { usePortfolio } from '../data/portfolioStore';
import { filterProjects } from '../utils/portfolioLogic';
import { ProjectCard } from './ProjectCard';
import { FooterPhysicsPile } from './FooterPhysicsPile';
import { ScrollDepthReveal } from './ScrollDepthReveal';

interface ProjectsArchiveViewProps {
  onSelectProject: (slug: string) => void;
  onBackHome: () => void;
}

const CATEGORIES: ProjectCategory[] = [
  'All',
  'Web & 3D',
  'Product Design',
  'AI & Systems',
  'Creative Code',
];

export function ProjectsArchiveView({
  onSelectProject,
  onBackHome,
}: ProjectsArchiveViewProps) {
  const { content } = usePortfolio();
  const projects = content.projects;
  const archiveCopy = content.sections.archive;
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('All');
  const visibleProjects = filterProjects(projects, selectedCategory);

  return (
    <div
      data-testid="projects-archive-view"
      className="min-h-screen bg-[#040B09] text-[#F8FAFC] pt-28 flex flex-col justify-between"
    >
      <div className="max-w-[1360px] w-full mx-auto px-5 sm:px-10 pb-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-[#10B981]/15">
          <div>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#94ABA4] hover:text-[#10B981] transition-colors mb-5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              {archiveCopy.backLabel}
            </button>
            <h1 className="font-editorial text-5xl sm:text-6xl lg:text-7xl font-normal tracking-[-0.03em] leading-[1.02]">
              {archiveCopy.heading}
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[#94ABA4] max-w-[52ch] leading-relaxed">
              {archiveCopy.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter projects by category">
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-full text-xs font-medium tracking-wide transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#10B981] text-[#040B09] font-semibold'
                      : 'bg-[#0A1613] text-[#94ABA4] border border-[#064E3B]/70 hover:text-[#F8FAFC] hover:border-[#10B981]/50'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 mb-10 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.16em] text-[#84A198]">
          <span>
            Showing {visibleProjects.length} of {projects.length} Works
          </span>
          <span>Filter · {selectedCategory}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-16 lg:gap-y-20">
          {visibleProjects.map((project, idx) => (
            <ScrollDepthReveal
              key={project.slug}
              variant="card"
              columnIndex={idx % 2}
              resetKey={selectedCategory}
            >
              {(mediaRef) => (
                <ProjectCard
                  project={project}
                  indexLabel={`0${idx + 1}`}
                  mediaParallaxRef={mediaRef}
                  onSelect={onSelectProject}
                />
              )}
            </ScrollDepthReveal>
          ))}
        </div>
      </div>

      {/* Bottom Interactive Geometric Physics Tray */}
      <div className="w-full border-t border-[#10B981]/18 bg-[#040B09]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-10 pt-5 flex items-center justify-end">
          <button
            type="button"
            onClick={onBackHome}
            className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#94ABA4] hover:text-[#10B981] transition-colors cursor-pointer"
          >
            {archiveCopy.returnHomeLabel}
          </button>
        </div>
        <div className="h-[340px]">
          <FooterPhysicsPile />
        </div>
      </div>
    </div>
  );
}
