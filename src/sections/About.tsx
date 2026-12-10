import { motion, useInView } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';
import { Award, BookOpen, Code2, Cpu, Server, Globe, Package } from 'lucide-react';

interface CounterProps {
  end: number;
  suffix?: string;
  duration?: number;
}

function Counter({ end, suffix = '', duration = 2000 }: CounterProps) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;

    let startTime: number;
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      
      // Ease out cubic
      const easeOut = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(easeOut * end));

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [isInView, end, duration]);

  return (
    <span ref={ref}>
      {count}{suffix}
    </span>
  );
}

const stats = [
  { icon: Package, value: 2, suffix: '', label: 'Published Packages' },
  { icon: Code2, value: 8, suffix: '', label: 'Projects Built' },
  { icon: Award, value: 18, suffix: '', label: 'Certificates' },
  { icon: BookOpen, value: 7.76, suffix: '', label: 'CGPA' },
];

const expertiseAreas = [
  { icon: Cpu, title: 'Agentic AI & LLM', desc: 'Agents, tool calling, MCP, retrieval' },
  { icon: Server, title: 'Full-Stack Engineering', desc: 'React, TypeScript, FastAPI, Docker' },
  { icon: Globe, title: 'AI/ML & Data', desc: 'Model training, evaluation, dashboards' },
];

const easeOutExpo: [number, number, number, number] = [0.16, 1, 0.3, 1];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: easeOutExpo,
    },
  },
};

export default function About() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="about" className="relative py-24 md:py-32 bg-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Expertise Areas - Quick Scan */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-16"
        >
          {expertiseAreas.map((area, index) => (
            <motion.div
              key={area.title}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="flex items-center gap-4 p-4 rounded-xl bg-primary/5 border border-primary/20"
            >
              <div className="p-3 rounded-lg bg-primary/10 text-primary">
                <area.icon size={24} />
              </div>
              <div>
                <div className="text-white font-semibold">{area.title}</div>
                <div className="text-sm text-muted-foreground">{area.desc}</div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          ref={ref}
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid lg:grid-cols-2 gap-16 items-start"
        >
          {/* Text Content */}
          <div>
            <motion.div variants={itemVariants} className="mb-6">
              <span className="text-primary font-mono text-sm">01. About Me</span>
            </motion.div>
            
            <motion.h2
              variants={itemVariants}
              className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-8"
            >
              Building <span className="text-gradient">real AI systems</span> that scale
            </motion.h2>

            <motion.div variants={itemVariants} className="space-y-5 text-muted-foreground leading-relaxed">
              <p className="text-white/90 text-lg">
                I'm an AI and full-stack engineer in the making, currently in my final year of B.Tech in Computer Science
                and Engineering (Data Science) at G. Pulla Reddy Engineering College, Kurnool, with a CGPA of 7.76.
              </p>

              <p>
                I build and ship software, not just coursework. <span className="text-white font-medium">GakrCLI</span>, my
                AI coding agent, works across 20+ LLM providers with MCP tool calling, sub-agents and permission controls,
                and is published on npm. <span className="text-white font-medium">scout-it</span>, my Python search and
                content-extraction toolkit with 10+ API integrations, semantic search and about 790 tests, is published on
                PyPI. I also built a React and FastAPI analytics platform with JWT authentication and Docker deployment, and
                trained and evaluated machine learning models during an AI/ML internship at InternPe.
              </p>

              <p>
                What I care about is making AI systems practical: <span className="text-white font-medium">clear interfaces,
                reliable behavior when things fail</span>, and code that is easy to extend and maintain. My interests sit in
                agentic AI and LLM engineering, full-stack development, and AI/ML model work - taking ideas from experiment
                to something people can actually install and use.
              </p>

              <p>
                My academic journey began with a perfect <span className="text-white font-medium">10/10 GPA</span> in 10th
                grade and <span className="text-white font-medium">948/1000</span> in Intermediate. Since then I've interned
                at <span className="text-white font-medium">InternPe</span> (AI/ML, May - Jun 2026) and{' '}
                <span className="text-white font-medium">Devit</span> (May - Jun 2026).
              </p>
            </motion.div>
          </div>

          {/* Portrait + Stats */}
          <motion.div variants={itemVariants} className="flex flex-col gap-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={isInView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.7, ease: easeOutExpo }}
              className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-dark-border bg-dark-card group"
            >
              <img
                src="/about-portrait.jpg"
                alt="Gajjala Ashok Kumar Reddy"
                width={720}
                height={900}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover object-[center_18%] transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10 pointer-events-none" />
            </motion.div>

            <div className="grid grid-cols-2 gap-4">
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={isInView ? { opacity: 1, scale: 1 } : {}}
                  transition={{ delay: 0.3 + index * 0.1, duration: 0.5 }}
                  className="group p-6 rounded-2xl bg-dark-card border border-dark-border hover:border-primary transition-all duration-300"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-3 rounded-xl bg-primary/10 text-primary">
                      <stat.icon size={24} />
                    </div>
                  </div>
                  <div className="text-3xl md:text-4xl font-bold text-white mb-1">
                    {stat.value % 1 === 0 ? (
                      <Counter end={stat.value} suffix={stat.suffix} />
                    ) : (
                      <>{stat.value}{stat.suffix}</>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
