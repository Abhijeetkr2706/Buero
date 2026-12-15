import { motion } from 'motion/react';
import { PROJECTS, type ProjectId } from '../data/catalog';

const PROJECT_SECTION_IDS: Record<ProjectId, string> = {
  office: 'project-office',
  intimacy: 'project-intimacy',
  date: 'project-date',
};

export function ProjectsOverview() {
  const scrollToProject = (projectId: ProjectId) => {
    const targetId = PROJECT_SECTION_IDS[projectId];
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="scroll-mt-[80px] bg-[#FFFFFF] border-b border-[#141415]/10 py-18 sm:py-24"
    >
      <div className="px-6 sm:px-10 lg:px-14">
        {/* Centered PROJECTS Masthead */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-2xl mx-auto mb-14 sm:mb-16"
        >
          <p className="text-[10px] tracking-[0.28em] uppercase text-[#8A817C]">
            THE BUREAU OF SCENT
          </p>
          <h2
            id="projects-heading"
            className="mt-3 font-display font-normal uppercase text-[#141415] tracking-[0.24em] text-2xl sm:text-4xl leading-none"
          >
            PROJECTS
          </h2>
          <div
            aria-hidden="true"
            className="w-12 h-[1px] bg-[#141415]/30 mx-auto my-5"
          />
          <p className="text-[11px] font-light tracking-[0.24em] uppercase text-[#141415]/75">
            SAME OCCASION. DIFFERENT INTERPRETATIONS.
          </p>
        </motion.div>

        {/* Three Editorial Cards in Clean Horizontal Sequence */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {PROJECTS.map((project, idx) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.6,
                delay: idx * 0.09,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="group relative overflow-hidden bg-[#141415]"
            >
              <button
                type="button"
                onClick={() => scrollToProject(project.id)}
                aria-label={`Explore ${project.number} ${project.title} — ${project.subtitle}`}
                className="block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#7C606B]"
              >
                <div className="relative overflow-hidden aspect-[382/400]">
                  <img
                    src={project.cardImage}
                    alt={project.cardImageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover block transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                  />
                  {/* Subtle hover sheen & active bottom hairline */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[#FFFFFF]/0 group-hover:bg-[#FFFFFF]/[0.04] transition-colors duration-300"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 inset-x-0 h-[2px] bg-[#7C606B] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500 ease-out"
                  />
                </div>
              </button>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
