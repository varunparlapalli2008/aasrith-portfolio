import { useState } from 'react';
import { Copy, Plus, Sparkles } from 'lucide-react';
import type {
  CaseStudySlide,
  PortfolioContent,
  PortfolioProject,
  ProjectCategory,
} from '../data/portfolioData';
import {
  STUDIO_INPUT_CLASS,
  StudioColorField,
  StudioField,
  StudioItemReorderControls,
  StudioMediaUploadField,
  StudioSectionCard,
  StudioStringListEditor,
  StudioTextArea,
  StudioTextInput,
  reorderArrayItem,
} from './StudioUiPrimitives';

const PROJECT_CATEGORIES: Array<Exclude<ProjectCategory, 'All'>> = [
  'Web & 3D',
  'Product Design',
  'AI & Systems',
  'Creative Code',
];

const SLIDE_KINDS: CaseStudySlide['kind'][] = [
  'image',
  'typography-sheet',
  'architecture',
  'metrics',
  'mockup',
];

function createBlankProject(existingCount: number): PortfolioProject {
  const idNum = existingCount + 1;
  return {
    slug: `new-project-${Date.now().toString().slice(-4)}`,
    title: `Untitled Project ${idNum}`,
    year: String(new Date().getFullYear()),
    category: 'Web & 3D',
    tags: ['WEB', 'DESIGN', 'DEVELOPMENT'],
    thumbnail: '',
    summary: 'Short project summary describing what you built and the craft behind it.',
    story: ['Write the first chapter of the case study narrative here.'],
    services: ['Design', 'Frontend Engineering'],
    techStack: ['React', 'TypeScript', 'Tailwind CSS'],
    links: [{ label: 'Live Demo', url: 'https://example.com' }],
    githubUrl: 'https://github.com',
    liveUrl: 'https://example.com',
    theme: {
      bg: '#0C1411',
      surface: '#14201B',
      text: '#F8FAFC',
      muted: '#9EB5AE',
      accent: '#10B981',
      isLight: false,
    },
    slides: [
      {
        id: `slide-${Date.now()}`,
        kind: 'architecture',
        title: 'Engineering Highlights',
        caption: 'Key implementation details and architecture decisions.',
        bullets: ['Built responsive modular components with smooth 60fps transitions'],
      },
    ],
  };
}

function createBlankSlide(kind: CaseStudySlide['kind']): CaseStudySlide {
  const id = `slide-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  if (kind === 'image') {
    return {
      id,
      kind,
      title: 'Visual Showcase',
      caption: 'Describe what this screen or visual captures.',
      image: '',
    };
  }
  if (kind === 'typography-sheet') {
    return {
      id,
      kind,
      title: 'Visual Identity & Palette',
      caption: 'Core surface and accent colors used across the build.',
      palette: [
        { name: 'Primary Surface', hex: '#040B09' },
        { name: 'Emerald Accent', hex: '#10B981' },
      ],
    };
  }
  if (kind === 'metrics') {
    return {
      id,
      kind,
      title: 'Measured Impact',
      caption: 'Key performance or adoption results.',
      metrics: [{ value: '98 / 100', label: 'Lighthouse Performance' }],
    };
  }
  return {
    id,
    kind,
    title: 'Engineering Notes',
    caption: 'Architectural highlights and technical breakdown.',
    bullets: ['Modular component architecture'],
  };
}

export function StudioProjectsEditor({
  draft,
  setDraft,
  resolveAssetUrl,
  stageAssetFile,
}: {
  draft: PortfolioContent;
  setDraft: (next: PortfolioContent | ((prev: PortfolioContent) => PortfolioContent)) => void;
  resolveAssetUrl: (url?: string) => string;
  stageAssetFile: (file: File) => Promise<string>;
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const projects = draft.projects;
  const safeIdx = Math.min(selectedIdx, Math.max(0, projects.length - 1));
  const activeProject = projects[safeIdx];

  const updateProject = (idx: number, patch: Partial<PortfolioProject>) => {
    setDraft((prev) => {
      const nextProjects = [...prev.projects];
      nextProjects[idx] = { ...nextProjects[idx], ...patch };
      return { ...prev, projects: nextProjects };
    });
  };

  const addProject = () => {
    const newProj = createBlankProject(projects.length);
    setDraft((prev) => ({
      ...prev,
      projects: [newProj, ...prev.projects],
    }));
    setSelectedIdx(0);
  };

  const duplicateProject = (idx: number) => {
    const source = projects[idx];
    if (!source) return;
    const copy = JSON.parse(JSON.stringify(source)) as PortfolioProject;
    copy.slug = `${source.slug}-copy-${Date.now().toString().slice(-3)}`;
    copy.title = `${source.title} (Copy)`;
    setDraft((prev) => {
      const nextProjects = [...prev.projects];
      nextProjects.splice(idx + 1, 0, copy);
      return { ...prev, projects: nextProjects };
    });
    setSelectedIdx(idx + 1);
  };

  const deleteProject = (idx: number) => {
    setDraft((prev) => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== idx),
    }));
    setSelectedIdx((prev) => Math.max(0, Math.min(prev, projects.length - 2)));
  };

  const moveProject = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= projects.length) return;
    setDraft((prev) => ({
      ...prev,
      projects: reorderArrayItem(prev.projects, idx, dir),
    }));
    setSelectedIdx(nextIdx);
  };

  return (
    <div className="space-y-6">
      <StudioSectionCard
        title="Selected Works & Archive Headings"
        description="Customize the section headers on the home page and the full Projects Archive view."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StudioTextInput
            label="Selected Works Eyebrow"
            value={draft.sections.selectedWorks.eyebrow}
            onChange={(eyebrow) =>
              setDraft((prev) => ({
                ...prev,
                sections: {
                  ...prev.sections,
                  selectedWorks: { ...prev.sections.selectedWorks, eyebrow },
                },
              }))
            }
          />
          <StudioTextInput
            label="Selected Works Heading"
            value={draft.sections.selectedWorks.heading}
            onChange={(heading) =>
              setDraft((prev) => ({
                ...prev,
                sections: {
                  ...prev.sections,
                  selectedWorks: { ...prev.sections.selectedWorks, heading },
                },
              }))
            }
          />
          <StudioTextInput
            label="Explore Archive Prompt"
            value={draft.sections.selectedWorks.footerPrompt}
            onChange={(footerPrompt) =>
              setDraft((prev) => ({
                ...prev,
                sections: {
                  ...prev.sections,
                  selectedWorks: { ...prev.sections.selectedWorks, footerPrompt },
                },
              }))
            }
          />
          <StudioTextInput
            label="Archive Button Label"
            value={draft.sections.selectedWorks.archiveCtaLabel}
            onChange={(archiveCtaLabel) =>
              setDraft((prev) => ({
                ...prev,
                sections: {
                  ...prev.sections,
                  selectedWorks: { ...prev.sections.selectedWorks, archiveCtaLabel },
                },
              }))
            }
          />
          <StudioTextInput
            label="Archive Page Heading"
            value={draft.sections.archive.heading}
            onChange={(heading) =>
              setDraft((prev) => ({
                ...prev,
                sections: {
                  ...prev.sections,
                  archive: { ...prev.sections.archive, heading },
                },
              }))
            }
          />
          <StudioTextInput
            label="Archive Back Link Label"
            value={draft.sections.archive.backLabel}
            onChange={(backLabel) =>
              setDraft((prev) => ({
                ...prev,
                sections: {
                  ...prev.sections,
                  archive: { ...prev.sections.archive, backLabel },
                },
              }))
            }
          />
        </div>
        <StudioTextArea
          label="Archive Page Description"
          value={draft.sections.archive.description}
          rows={2}
          onChange={(description) =>
            setDraft((prev) => ({
              ...prev,
              sections: {
                ...prev.sections,
                archive: { ...prev.sections.archive, description },
              },
            }))
          }
        />
      </StudioSectionCard>

      <StudioSectionCard
        title={`Projects & Case Studies (${projects.length})`}
        description="First 6 matching projects appear in Selected Works on the home page; all projects appear in the Complete Archive."
        actions={
          <button
            type="button"
            onClick={addProject}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#10B981] text-[#040B09] text-xs font-semibold hover:bg-[#34D399] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Project</span>
          </button>
        }
      >
        {projects.length === 0 ? (
          <p className="text-sm text-[#8EA8A0]">
            No projects yet. Click &ldquo;Add Project&rdquo; to create your first case study.
          </p>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            {/* Project Selector List */}
            <div className="xl:col-span-4 space-y-2">
              {projects.map((proj, idx) => {
                const isSelected = idx === safeIdx;
                return (
                  <div
                    key={`${proj.slug}-${idx}`}
                    className={`rounded-xl border p-3 transition-colors ${
                      isSelected
                        ? 'bg-[#0A1E17] border-[#10B981]'
                        : 'bg-[#040B09] border-[#064E3B]/70 hover:border-[#10B981]/45'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      className="w-full text-left cursor-pointer"
                    >
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#10B981]">
                        0{idx + 1} · {proj.category} · {proj.year}
                      </p>
                      <p className="font-display font-medium text-sm text-[#F8FAFC] mt-0.5 truncate">
                        {proj.title}
                      </p>
                    </button>

                    <div className="mt-2.5 pt-2 border-t border-[#10B981]/12 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => duplicateProject(idx)}
                        className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#8EA8A0] hover:text-[#34D399] cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                        <span>Duplicate</span>
                      </button>
                      <StudioItemReorderControls
                        index={idx}
                        total={projects.length}
                        onMove={(dir) => moveProject(idx, dir)}
                        onDelete={() => deleteProject(idx)}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Active Project Editor */}
            {activeProject && (
              <div className="xl:col-span-8 space-y-5 rounded-2xl bg-[#040B09]/70 border border-[#064E3B] p-4 sm:p-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <StudioTextInput
                    label="Project Title"
                    value={activeProject.title}
                    onChange={(title) => updateProject(safeIdx, { title })}
                  />
                  <StudioTextInput
                    label="URL Slug"
                    value={activeProject.slug}
                    onChange={(slug) => updateProject(safeIdx, { slug })}
                  />
                  <StudioTextInput
                    label="Year"
                    value={activeProject.year}
                    onChange={(year) => updateProject(safeIdx, { year })}
                  />
                  <StudioField label="Category">
                    <select
                      value={activeProject.category}
                      onChange={(e) =>
                        updateProject(safeIdx, {
                          category: e.target.value as Exclude<ProjectCategory, 'All'>,
                        })
                      }
                      className={STUDIO_INPUT_CLASS}
                    >
                      {PROJECT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </StudioField>
                </div>

                <StudioMediaUploadField
                  label="Thumbnail Image"
                  value={activeProject.thumbnail ?? ''}
                  resolvedPreviewUrl={resolveAssetUrl(activeProject.thumbnail)}
                  accept="image/*"
                  kind="image"
                  hint="Leave blank to use Procedural Art"
                  onChangeUrl={(thumbnail) =>
                    updateProject(safeIdx, {
                      thumbnail: thumbnail || undefined,
                    })
                  }
                  onUploadFile={stageAssetFile}
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <StudioField label="Procedural Card Art">
                    <select
                      value={activeProject.proceduralArt ?? 'none'}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateProject(safeIdx, {
                          proceduralArt:
                            val === 'none'
                              ? undefined
                              : (val as PortfolioProject['proceduralArt']),
                        });
                      }}
                      className={STUDIO_INPUT_CLASS}
                    >
                      <option value="none">None (use thumbnail)</option>
                      <option value="monogram">Monogram Glow</option>
                      <option value="globe">Orbital Rings</option>
                      <option value="kinetic-grid">Kinetic Grid</option>
                    </select>
                  </StudioField>
                  <StudioTextInput
                    label="Live URL"
                    value={activeProject.liveUrl}
                    onChange={(liveUrl) => updateProject(safeIdx, { liveUrl })}
                  />
                  <StudioTextInput
                    label="GitHub Repo URL"
                    value={activeProject.githubUrl ?? ''}
                    onChange={(githubUrl) =>
                      updateProject(safeIdx, { githubUrl: githubUrl || undefined })
                    }
                  />
                </div>

                <StudioTextArea
                  label="Card Summary"
                  rows={2}
                  value={activeProject.summary}
                  onChange={(summary) => updateProject(safeIdx, { summary })}
                />

                <StudioStringListEditor
                  label="Case Study Narrative Paragraphs"
                  items={activeProject.story}
                  multiline
                  addLabel="Add Paragraph"
                  onChange={(story) => updateProject(safeIdx, { story })}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <StudioStringListEditor
                    label="Tags"
                    items={activeProject.tags}
                    addLabel="Tag"
                    onChange={(tags) => updateProject(safeIdx, { tags })}
                  />
                  <StudioStringListEditor
                    label="Services"
                    items={activeProject.services}
                    addLabel="Service"
                    onChange={(services) => updateProject(safeIdx, { services })}
                  />
                  <StudioStringListEditor
                    label="Tech Stack"
                    items={activeProject.techStack}
                    addLabel="Tech"
                    onChange={(techStack) => updateProject(safeIdx, { techStack })}
                  />
                </div>

                {/* Reference Links */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#9EB5AE]">
                      Case Study Links ({activeProject.links.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateProject(safeIdx, {
                          links: [...activeProject.links, { label: 'New Link', url: '#' }],
                        })
                      }
                      className="px-2.5 py-1 rounded-lg bg-[#064E3B]/50 border border-[#10B981]/30 font-mono text-[10px] text-[#34D399] cursor-pointer"
                    >
                      + Link
                    </button>
                  </div>
                  {activeProject.links.map((lnk, lIdx) => (
                    <div key={lIdx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={lnk.label}
                        placeholder="Label"
                        onChange={(e) => {
                          const next = [...activeProject.links];
                          next[lIdx] = { ...next[lIdx], label: e.target.value };
                          updateProject(safeIdx, { links: next });
                        }}
                        className={`${STUDIO_INPUT_CLASS} sm:col-span-5`}
                      />
                      <input
                        type="text"
                        value={lnk.url}
                        placeholder="URL or #anchor"
                        onChange={(e) => {
                          const next = [...activeProject.links];
                          next[lIdx] = { ...next[lIdx], url: e.target.value };
                          updateProject(safeIdx, { links: next });
                        }}
                        className={`${STUDIO_INPUT_CLASS} sm:col-span-6`}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateProject(safeIdx, {
                            links: activeProject.links.filter((_, i) => i !== lIdx),
                          })
                        }
                        className="px-2.5 py-2 rounded-xl border border-[#064E3B] text-xs text-[#8EA8A0] hover:text-rose-300 cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                {/* Case Study Theme */}
                <div className="pt-4 border-t border-[#10B981]/14 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#10B981]">
                      Case Study Color Theme
                    </span>
                    <label className="inline-flex items-center gap-2 text-xs text-[#D7E6E1] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={activeProject.theme.isLight}
                        onChange={(e) =>
                          updateProject(safeIdx, {
                            theme: { ...activeProject.theme, isLight: e.target.checked },
                          })
                        }
                        className="accent-[#10B981]"
                      />
                      <span>Light Background Mode</span>
                    </label>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <StudioColorField
                      label="Background"
                      value={activeProject.theme.bg}
                      onChange={(bg) =>
                        updateProject(safeIdx, { theme: { ...activeProject.theme, bg } })
                      }
                    />
                    <StudioColorField
                      label="Card Surface"
                      value={activeProject.theme.surface}
                      onChange={(surface) =>
                        updateProject(safeIdx, { theme: { ...activeProject.theme, surface } })
                      }
                    />
                    <StudioColorField
                      label="Text"
                      value={activeProject.theme.text}
                      onChange={(text) =>
                        updateProject(safeIdx, { theme: { ...activeProject.theme, text } })
                      }
                    />
                    <StudioColorField
                      label="Muted Text"
                      value={activeProject.theme.muted}
                      onChange={(muted) =>
                        updateProject(safeIdx, { theme: { ...activeProject.theme, muted } })
                      }
                    />
                    <StudioColorField
                      label="Accent"
                      value={activeProject.theme.accent}
                      onChange={(accent) =>
                        updateProject(safeIdx, { theme: { ...activeProject.theme, accent } })
                      }
                    />
                  </div>
                </div>

                {/* Case Study Slides Editor */}
                <div className="pt-4 border-t border-[#10B981]/14 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#10B981] inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Case Study Slides ({activeProject.slides.length})</span>
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(['image', 'typography-sheet', 'architecture', 'metrics'] as const).map(
                        (kind) => (
                          <button
                            key={kind}
                            type="button"
                            onClick={() =>
                              updateProject(safeIdx, {
                                slides: [...activeProject.slides, createBlankSlide(kind)],
                              })
                            }
                            className="px-2.5 py-1 rounded-lg bg-[#064E3B]/45 border border-[#10B981]/30 font-mono text-[10px] uppercase tracking-[0.1em] text-[#34D399] hover:bg-[#059669]/40 cursor-pointer"
                          >
                            + {kind}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <div className="space-y-3">
                    {activeProject.slides.map((slide, sIdx) => {
                      const updateSlide = (patch: Partial<CaseStudySlide>) => {
                        const nextSlides = [...activeProject.slides];
                        nextSlides[sIdx] = { ...nextSlides[sIdx], ...patch };
                        updateProject(safeIdx, { slides: nextSlides });
                      };

                      return (
                        <div
                          key={slide.id}
                          className="rounded-xl bg-[#071310] border border-[#10B981]/18 p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#10B981]">
                              Slide 0{sIdx + 1} · {slide.kind}
                            </span>
                            <StudioItemReorderControls
                              index={sIdx}
                              total={activeProject.slides.length}
                              onMove={(dir) =>
                                updateProject(safeIdx, {
                                  slides: reorderArrayItem(activeProject.slides, sIdx, dir),
                                })
                              }
                              onDelete={() =>
                                updateProject(safeIdx, {
                                  slides: activeProject.slides.filter((_, i) => i !== sIdx),
                                })
                              }
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <StudioField label="Slide Type">
                              <select
                                value={slide.kind}
                                onChange={(e) =>
                                  updateSlide({ kind: e.target.value as CaseStudySlide['kind'] })
                                }
                                className={STUDIO_INPUT_CLASS}
                              >
                                {SLIDE_KINDS.map((k) => (
                                  <option key={k} value={k}>
                                    {k}
                                  </option>
                                ))}
                              </select>
                            </StudioField>
                            <div className="sm:col-span-2">
                              <StudioTextInput
                                label="Slide Title"
                                value={slide.title}
                                onChange={(title) => updateSlide({ title })}
                              />
                            </div>
                          </div>

                          <StudioTextArea
                            label="Slide Caption"
                            rows={2}
                            value={slide.caption}
                            onChange={(caption) => updateSlide({ caption })}
                          />

                          {slide.kind === 'image' && (
                            <StudioMediaUploadField
                              label="Slide Image"
                              value={slide.image ?? ''}
                              resolvedPreviewUrl={resolveAssetUrl(slide.image)}
                              accept="image/*"
                              kind="image"
                              onChangeUrl={(image) => updateSlide({ image })}
                              onUploadFile={stageAssetFile}
                            />
                          )}

                          {(slide.kind === 'architecture' || slide.kind === 'mockup') && (
                            <StudioStringListEditor
                              label="Bullet Points"
                              items={slide.bullets ?? []}
                              addLabel="Bullet"
                              onChange={(bullets) => updateSlide({ bullets })}
                            />
                          )}

                          {slide.kind === 'metrics' && (
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#9EB5AE]">
                                  Metrics ({slide.metrics?.length ?? 0})
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateSlide({
                                      metrics: [
                                        ...(slide.metrics ?? []),
                                        { value: '100%', label: 'Metric label' },
                                      ],
                                    })
                                  }
                                  className="px-2.5 py-1 rounded-lg bg-[#064E3B]/50 border border-[#10B981]/30 font-mono text-[10px] text-[#34D399] cursor-pointer"
                                >
                                  + Metric
                                </button>
                              </div>
                              {(slide.metrics ?? []).map((m, mIdx) => (
                                <div key={mIdx} className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                                  <input
                                    type="text"
                                    value={m.value}
                                    placeholder="Value (e.g. 98/100)"
                                    onChange={(e) => {
                                      const next = [...(slide.metrics ?? [])];
                                      next[mIdx] = { ...next[mIdx], value: e.target.value };
                                      updateSlide({ metrics: next });
                                    }}
                                    className={`${STUDIO_INPUT_CLASS} sm:col-span-2`}
                                  />
                                  <input
                                    type="text"
                                    value={m.label}
                                    placeholder="Label"
                                    onChange={(e) => {
                                      const next = [...(slide.metrics ?? [])];
                                      next[mIdx] = { ...next[mIdx], label: e.target.value };
                                      updateSlide({ metrics: next });
                                    }}
                                    className={`${STUDIO_INPUT_CLASS} sm:col-span-2`}
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateSlide({
                                        metrics: (slide.metrics ?? []).filter((_, i) => i !== mIdx),
                                      })
                                    }
                                    className="px-3 py-2 rounded-xl border border-[#064E3B] text-xs text-[#8EA8A0] hover:text-rose-300 cursor-pointer"
                                  >
                                    Remove
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}

                          {slide.kind === 'typography-sheet' && (
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#9EB5AE]">
                                  Palette Swatches ({slide.palette?.length ?? 0})
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateSlide({
                                      palette: [
                                        ...(slide.palette ?? []),
                                        { name: 'Accent', hex: '#10B981' },
                                      ],
                                    })
                                  }
                                  className="px-2.5 py-1 rounded-lg bg-[#064E3B]/50 border border-[#10B981]/30 font-mono text-[10px] text-[#34D399] cursor-pointer"
                                >
                                  + Swatch
                                </button>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {(slide.palette ?? []).map((sw, swIdx) => (
                                  <div
                                    key={swIdx}
                                    className="flex items-center gap-2 rounded-xl bg-[#040B09] border border-[#064E3B] p-2"
                                  >
                                    <input
                                      type="color"
                                      value={/^#[0-9A-Fa-f]{6}$/.test(sw.hex) ? sw.hex : '#10B981'}
                                      onChange={(e) => {
                                        const next = [...(slide.palette ?? [])];
                                        next[swIdx] = { ...next[swIdx], hex: e.target.value };
                                        updateSlide({ palette: next });
                                      }}
                                      className="w-7 h-7 rounded bg-transparent border-0 cursor-pointer shrink-0"
                                    />
                                    <input
                                      type="text"
                                      value={sw.name}
                                      placeholder="Color name"
                                      onChange={(e) => {
                                        const next = [...(slide.palette ?? [])];
                                        next[swIdx] = { ...next[swIdx], name: e.target.value };
                                        updateSlide({ palette: next });
                                      }}
                                      className="w-full bg-transparent text-xs text-[#F8FAFC] focus:outline-none"
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateSlide({
                                          palette: (slide.palette ?? []).filter((_, i) => i !== swIdx),
                                        })
                                      }
                                      className="text-xs text-[#8EA8A0] hover:text-rose-300 px-1.5 cursor-pointer"
                                    >
                                      ×
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </StudioSectionCard>
    </div>
  );
}
