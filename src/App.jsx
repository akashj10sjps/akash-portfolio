import React, { useState, useEffect } from 'react';
import { 
  Mail, ExternalLink, Code2, Terminal, Briefcase, 
  Database, Star, GitFork, Loader2
} from 'lucide-react';

// Custom inline SVG icons for social platforms to bypass dependency export issues
const GithubIcon = ({ size = 20, ...props }) => (
  <svg 
    viewBox="0 0 24 24" 
    width={size} 
    height={size} 
    stroke="currentColor" 
    strokeWidth="2" 
    fill="none" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    {...props}
  >
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
  </svg>
);

const LinkedinIcon = ({ size = 20, ...props }) => (
  <svg 
    viewBox="0 0 24 24" 
    width={size} 
    height={size} 
    stroke="currentColor" 
    strokeWidth="2" 
    fill="none" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    {...props}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
    <rect x="2" y="9" width="4" height="12"></rect>
    <circle cx="4" cy="4" r="2"></circle>
  </svg>
);

// Color map for languages
const LANG_COLORS = {
  python: "#3572A5",
  javascript: "#f1e05a",
  typescript: "#3178c6",
  java: "#b07219",
  html: "#e34c26",
  css: "#563d7c",
  fallback: "#8b5cf6"
};

// Fallback project list if API rate limits out
const FALLBACK_PROJECTS = [
  {
    name: "crawlite",
    description: "AI-Native Web Scraper & Markdown Cleaner built to convert web articles into optimized prompt injects.",
    language: "Python",
    stargazers_count: 1,
    forks_count: 0,
    html_url: "https://github.com/akashj10sjps/crawlite",
    fork: false
  },
  {
    name: "Judge-AI-Project",
    description: "React/Vite dashboard for the Court Judgment Intelligence compliance tracking system.",
    language: "JavaScript",
    stargazers_count: 0,
    forks_count: 0,
    html_url: "https://github.com/akashj10sjps/Judge-AI-Project",
    fork: false
  },
  {
    name: "Debugging-AI",
    description: "AI assistant that analyzes source code for syntax/logic bugs and generates optimized patches.",
    language: "Python",
    stargazers_count: 0,
    forks_count: 0,
    html_url: "https://github.com/akashj10sjps/Debugging-AI",
    fork: false
  },
  {
    name: "Project1-HealthHub",
    description: "A full-stack medical records and health tracking portal designed with TypeScript.",
    language: "TypeScript",
    stargazers_count: 0,
    forks_count: 0,
    html_url: "https://github.com/akashj10sjps/Project1-HealthHub",
    fork: false
  },
  {
    name: "Java-Dsa-training",
    description: "Data Structures and Algorithms implementations and training code practiced in Java.",
    language: "Java",
    stargazers_count: 0,
    forks_count: 0,
    html_url: "https://github.com/akashj10sjps/Java-Dsa-training",
    fork: false
  },
  {
    name: "audioproject",
    description: "An audio extraction and signal playing project built for multimedia parsing.",
    language: "JavaScript",
    stargazers_count: 0,
    forks_count: 0,
    html_url: "https://github.com/akashj10sjps/audioproject",
    fork: false
  }
];

function App() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [stats, setStats] = useState({ totalCount: 0, languages: {} });

  useEffect(() => {
    fetchGitHubRepos();
  }, []);

  const fetchGitHubRepos = async () => {
    setLoading(true);
    try {
      const res = await fetch("https://api.github.com/users/akashj10sjps/repos?per_page=100&sort=pushed");
      if (!res.ok) throw new Error("API rate limit or connection issue");
      
      const data = await res.json();
      
      // Filter out forks by default but show if it's JudgeAi which contains active code
      const filtered = data.filter(repo => !repo.fork || repo.name.toLowerCase() === 'judgeai');
      
      // Map icons, descriptions, and formats
      const mapped = filtered.map(repo => ({
        name: repo.name,
        description: repo.description || getRepoFallbackDescription(repo.name),
        language: repo.language || detectLanguageByName(repo.name),
        stargazers_count: repo.stargazers_count,
        forks_count: repo.forks_count,
        html_url: repo.html_url,
        fork: repo.fork
      }));
      
      setProjects(mapped);
      calculateStats(mapped);
    } catch (err) {
      console.warn("Using local fallback projects list due to error:", err.message);
      setProjects(FALLBACK_PROJECTS);
      calculateStats(FALLBACK_PROJECTS);
    } finally {
      setLoading(false);
    }
  };

  const getRepoFallbackDescription = (name) => {
    const lower = name.toLowerCase();
    if (lower.includes('crawlite')) return "AI-Native Web Scraper & Markdown Cleaner to prepare web pages for LLM inputs.";
    if (lower.includes('judge-ai') || lower.includes('judgeai')) return "Court Judgment Intelligence System built to extract and audit court directives.";
    if (lower.includes('debugging')) return "Tool to analyze codebase logs and auto-correct errors using LLMs.";
    if (lower.includes('dsa') || lower.includes('java')) return "Practice implementations of foundational Data Structures and Algorithms.";
    if (lower.includes('healthhub')) return "Personal health record tracking and portal application.";
    if (lower.includes('audio')) return "Signal processor and sound playback analyzer application.";
    return "A software project published on GitHub.";
  };

  const detectLanguageByName = (name) => {
    const lower = name.toLowerCase();
    if (lower.includes('java-') || lower.includes('tripillar')) return "Java";
    if (lower.includes('project1')) return "TypeScript";
    if (lower.includes('html') || lower.includes('portfolio')) return "HTML";
    return "Python";
  };

  const calculateStats = (repos) => {
    const langCounts = {};
    let total = 0;
    
    repos.forEach(repo => {
      if (repo.language) {
        langCounts[repo.language] = (langCounts[repo.language] || 0) + 1;
        total++;
      }
    });

    // Calculate percentage representation
    const languages = {};
    for (const [lang, count] of Object.entries(langCounts)) {
      languages[lang] = {
        count,
        percentage: Math.round((count / total) * 100)
      };
    }
    
    setStats({
      totalCount: repos.length,
      languages
    });
  };

  // Icon selector based on repo parameters
  const getProjectIcon = (repo) => {
    const lowerName = repo.name.toLowerCase();
    const lowerLang = (repo.language || '').toLowerCase();

    if (lowerName.includes('ai') || lowerName.includes('crawlite') || lowerName.includes('debugging')) {
      return <Terminal size={24} className="accent-glow-cyan" />;
    }
    if (lowerLang === 'java') {
      return <Code2 size={24} />;
    }
    if (lowerName.includes('hub') || lowerName.includes('project1')) {
      return <Database size={24} />;
    }
    return <Briefcase size={24} />;
  };

  // Project Filtering Handler
  const getFilteredProjects = () => {
    if (activeFilter === 'all') return projects;
    
    return projects.filter(p => {
      const nameLower = p.name.toLowerCase();
      const langLower = (p.language || '').toLowerCase();
      
      if (activeFilter === 'ai') {
        return nameLower.includes('ai') || nameLower.includes('crawl') || nameLower.includes('debug');
      }
      if (activeFilter === 'web') {
        return nameLower.includes('project') || nameLower.includes('hub') || nameLower.includes('audio') || langLower === 'javascript' || langLower === 'typescript';
      }
      if (activeFilter === 'dsa') {
        return nameLower.includes('dsa') || nameLower.includes('java') || nameLower.includes('tripillar') || langLower === 'java';
      }
      return true;
    });
  };

  const filteredProjects = getFilteredProjects();

  return (
    <>
      {/* Navigation Header */}
      <header className="header">
        <div className="container nav">
          <div className="logo">Akash J.</div>
          <div className="nav-links">
            <a href="#home">Home</a>
            <a href="#skills">Skills</a>
            <a href="#projects">Projects</a>
            <a href="#contact">Contact</a>
          </div>
        </div>
      </header>

      {/* Hero Welcome Section */}
      <section id="home" className="hero">
        <div className="container hero-content">
          <div className="badge">Software Engineer</div>
          <h1>
            Hi, I'm <span className="gradient-text">Akash J.</span>
            <br />
            I build AI-native & Full-Stack tools.
          </h1>
          <p>
            Full-stack engineer specialized in building intelligent web architectures, 
            natural language extraction APIs, and automated tools using Python, JavaScript, and Java.
          </p>
          <div className="social-links">
            <a href="https://github.com/akashj10sjps" target="_blank" rel="noopener noreferrer" className="social-icon" title="GitHub Profile">
              <GithubIcon size={20} />
            </a>
            <a href="#" className="social-icon" title="LinkedIn Profile">
              <LinkedinIcon size={20} />
            </a>
            <a href="mailto:akashj10sjps@gmail.com" className="social-icon" title="Email Contact">
              <Mail size={20} />
            </a>
          </div>
        </div>
      </section>

      {/* Skills & Statistics Section */}
      <section id="skills" className="stats-section">
        <div className="container">
          <h2 className="section-title">GitHub Profile Insights</h2>
          
          <div className="stats-grid">
            <div className="stat-card">
              <h4>Total Repositories</h4>
              <div className="stat-value">{stats.totalCount || 12}</div>
            </div>
            <div className="stat-card">
              <h4>Primary Focus</h4>
              <div className="stat-value">AI & Scrapes</div>
            </div>
            <div className="stat-card">
              <h4>Main Stack</h4>
              <div className="stat-value">Python / JS</div>
            </div>
          </div>

          {/* Languages distribution bars */}
          <div className="lang-bars">
            <h3 style={{ textAlign: 'center', marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>
              Language Distribution (by Repo Count)
            </h3>
            {Object.keys(stats.languages).length === 0 ? (
              // Loader placeholders
              ['Python', 'Java', 'JavaScript', 'TypeScript'].map((lang, idx) => (
                <div className="lang-bar-item" key={idx}>
                  <div className="lang-info">
                    <span>{lang}</span>
                    <span>... %</span>
                  </div>
                  <div className="bar-bg">
                    <div className="bar-fill" style={{ width: '0%', backgroundColor: LANG_COLORS[lang.toLowerCase()] }}></div>
                  </div>
                </div>
              ))
            ) : (
              Object.entries(stats.languages)
                .sort((a, b) => b[1].count - a[1].count)
                .map(([lang, info], idx) => {
                  const color = LANG_COLORS[lang.toLowerCase()] || LANG_COLORS.fallback;
                  return (
                    <div className="lang-bar-item" key={idx}>
                      <div className="lang-info">
                        <span>{lang}</span>
                        <span>{info.percentage}% ({info.count} {info.count === 1 ? 'repo' : 'repos'})</span>
                      </div>
                      <div className="bar-bg">
                        <div className="bar-fill" style={{ width: `${info.percentage}%`, backgroundColor: color }}></div>
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>
      </section>

      {/* Featured Projects Grid */}
      <section id="projects" className="projects">
        <div className="container">
          <h2 className="section-title">Showcase Repositories</h2>
          
          {/* Segmented Filter Buttons */}
          <div className="filter-container">
            <button 
              className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
              onClick={() => setActiveFilter('all')}
            >
              All Code
            </button>
            <button 
              className={`filter-btn ${activeFilter === 'ai' ? 'active' : ''}`}
              onClick={() => setActiveFilter('ai')}
            >
              AI & Automation
            </button>
            <button 
              className={`filter-btn ${activeFilter === 'web' ? 'active' : ''}`}
              onClick={() => setActiveFilter('web')}
            >
              Web Solutions
            </button>
            <button 
              className={`filter-btn ${activeFilter === 'dsa' ? 'active' : ''}`}
              onClick={() => setActiveFilter('dsa')}
            >
              DSA & Algorithms
            </button>
          </div>

          <div className="projects-grid">
            {loading ? (
              <div className="loader-container">
                <Loader2 className="spinner" size={36} />
                <p>Retrieving latest GitHub repositories...</p>
              </div>
            ) : filteredProjects.length === 0 ? (
              <div style={{ textAlign: 'center', gridColumn: '1 / -1', padding: '2rem', color: 'var(--text-secondary)' }}>
                No repositories found matching this category.
              </div>
            ) : (
              filteredProjects.map((project, index) => {
                const color = LANG_COLORS[(project.language || '').toLowerCase()] || LANG_COLORS.fallback;
                return (
                  <div className="project-card" key={index}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                      <div className="project-icon" style={{ color: color }}>
                        {getProjectIcon(project)}
                      </div>
                      {project.fork && (
                        <span style={{ fontSize: '10px', background: 'rgba(255,255,255,0.06)', padding: '2px 8px', borderRadius: '10px', color: 'var(--text-secondary)', border: '1px solid var(--glass-border)' }}>
                          Forked
                        </span>
                      )}
                    </div>
                    
                    <h3 className="project-title">{project.name}</h3>
                    <p className="project-desc">{project.description}</p>
                    
                    {/* Stars and Forks badges */}
                    <div className="project-stats-meta">
                      <span className="stat-badge-item">
                        <Star size={13} style={{ fill: 'currentColor' }} />
                        <span>{project.stargazers_count} stars</span>
                      </span>
                      <span className="stat-badge-item">
                        <GitFork size={13} />
                        <span>{project.forks_count} forks</span>
                      </span>
                    </div>

                    <div className="project-footer">
                      <div className="project-lang">
                        <span className="lang-dot" style={{ backgroundColor: color }}></span>
                        {project.language || 'Code'}
                      </div>
                      <a href={project.html_url} target="_blank" rel="noopener noreferrer" className="project-link">
                        Code <ExternalLink size={14} />
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Footer / Contact Details */}
      <footer className="footer" id="contact">
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Get in Touch</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Interested in working together or hiring me? Drop an email at:</p>
            <a href="mailto:akashj10sjps@gmail.com" style={{ color: 'var(--accent-1)', textDecoration: 'none', fontWeight: 600, fontSize: '1.1rem', display: 'inline-block', marginTop: '0.5rem' }}>
              akashj10sjps@gmail.com
            </a>
          </div>
          <div style={{ borderTop: '1px solid var(--glass-border)', width: '100%', paddingTop: '1.5rem', fontSize: '0.85rem' }}>
            <p>© {new Date().getFullYear()} Akash J. Designed and built with React.</p>
          </div>
        </div>
      </footer>
    </>
  );
}

export default App;
