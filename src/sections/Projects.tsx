import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import SelectedSystemsTrack from '../components/projects/SelectedSystemsTrack';
import ProjectInspectorDrawer from '../components/projects/ProjectInspectorDrawer';
import { projects, type Project } from '../data/projects';

export default function Projects() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  return (
    <>
      <SelectedSystemsTrack projects={projects} onSelectProject={setSelectedProject} />

      {/* View All Link */}
      <div className="bg-dark pb-20 md:pb-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <motion.a
            href="https://github.com/gajjalaashok75-UI"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 text-white hover:bg-white/10 border border-dark-border hover:border-primary transition-all duration-300"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            View All Projects on GitHub
            <ArrowUpRight size={18} />
          </motion.a>
        </motion.div>
      </div>

      <ProjectInspectorDrawer
        project={selectedProject}
        allProjects={projects}
        onClose={() => setSelectedProject(null)}
        onSwitchProject={setSelectedProject}
      />
    </>
  );
}
