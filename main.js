/* ===================================
   MAIN.JS — Portfolio Interactions
=================================== */

// ─── Fix FormSubmit "_next" redirect ──
// FormSubmit requires _next to be a FULL absolute URL, not a relative filename
// (a relative value is a documented cause of the redirect/submission silently
// failing). This resolves it correctly no matter what domain the site is hosted on.
(function fixFormSubmitNextUrl() {
  const nextField = document.querySelector('#contactForm input[name="_next"]');
  if (nextField) {
    nextField.value = new URL('thank-you.html', window.location.href).href;
  }
})();

// ─── Custom Cursor ───────────────────
const cursor = document.getElementById('cursor');
const follower = document.getElementById('cursorFollower');
let mouseX = 0, mouseY = 0;
let followerX = 0, followerY = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursor.style.left = mouseX + 'px';
  cursor.style.top  = mouseY + 'px';
});

function animateFollower() {
  followerX += (mouseX - followerX) * 0.12;
  followerY += (mouseY - followerY) * 0.12;
  follower.style.left = followerX + 'px';
  follower.style.top  = followerY + 'px';
  requestAnimationFrame(animateFollower);
}
animateFollower();

// Scale cursor on interactive elements
document.querySelectorAll('a, button, input, textarea, select, .project-card').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.transform = 'translate(-50%, -50%) scale(2.5)';
    cursor.style.background = 'rgba(200,169,110,0.6)';
    follower.style.transform = 'translate(-50%, -50%) scale(1.5)';
    follower.style.opacity = '0.2';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.transform = 'translate(-50%, -50%) scale(1)';
    cursor.style.background = 'var(--accent)';
    follower.style.transform = 'translate(-50%, -50%) scale(1)';
    follower.style.opacity = '0.5';
  });
});

// ─── Navbar Scroll Effect ────────────
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
});

// ─── Scroll Reveal ───────────────────
const revealEls = document.querySelectorAll('.reveal-up, .reveal-right');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

revealEls.forEach(el => revealObserver.observe(el));

// ─── Hero — immediate reveal on load ─
window.addEventListener('load', () => {
  document.querySelectorAll('#hero .reveal-up').forEach((el, i) => {
    setTimeout(() => el.classList.add('visible'), 200 + i * 150);
  });
});

// ─── Animated Counters ───────────────
const counters = document.querySelectorAll('.stat-num');

function animateCounter(el) {
  const target = parseInt(el.dataset.count, 10);
  const duration = 1800;
  const start = performance.now();

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease-out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target);
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = target;
  }
  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

counters.forEach(el => counterObserver.observe(el));

// ─── Active Nav Link on Scroll ───────
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => {
        link.classList.toggle(
          'active',
          link.getAttribute('href') === `#${entry.target.id}`
        );
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => sectionObserver.observe(s));

// ─── Smooth Scroll for Nav Links ─────
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ─── Parallax on Hero BG Text ────────
const heroBg = document.querySelector('.hero-bg-text');
if (heroBg) {
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    heroBg.style.transform = `translate(-50%, calc(-50% + ${scrollY * 0.3}px))`;
    heroBg.style.opacity = Math.max(0, 1 - scrollY / 600);
  }, { passive: true });
}

// ─── Project Card Tilt Effect ─────────
document.querySelectorAll('.project-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top)  / rect.height - 0.5;
    card.style.transform = `
      translateY(-8px)
      perspective(600px)
      rotateY(${x * 8}deg)
      rotateX(${-y * 6}deg)
    `;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

// ─── Contact Form Submission ──
// Submits natively to FormSubmit (no fetch/AJAX) — this is the reliable path
// FormSubmit is actually built for, and it's what triggers their one-time
// email confirmation correctly. On success it redirects to thank-you.html.
const form = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');

if (form) {
  form.addEventListener('submit', () => {
    // Let the browser submit normally — just show a brief loading state
    submitBtn.classList.add('loading');
    submitBtn.querySelector('.btn-text').textContent = 'Sending…';
  });
}

// ─── Skill group stagger on hover ────
document.querySelectorAll('.skill-group').forEach(group => {
  const spans = group.querySelectorAll('.skill-list span');
  group.addEventListener('mouseenter', () => {
    spans.forEach((span, i) => {
      span.style.transitionDelay = `${i * 40}ms`;
    });
  });
  group.addEventListener('mouseleave', () => {
    spans.forEach(span => span.style.transitionDelay = '0ms');
  });
});

// ─── Page load animation ──────────────
document.body.style.opacity = '0';
document.body.style.transition = 'opacity 0.6s ease';
window.addEventListener('load', () => {
  setTimeout(() => {
    document.body.style.opacity = '1';
  }, 50);
});

// ─── Case Study Modal ──────────────
const caseStudyData = {
  neuralforge: {
    title: 'NeuralForge',
    category: 'Machine Learning',
    image: 'neuro.png',
    overview: 'NeuralForge is a comprehensive machine learning research platform designed to enable researchers and developers to build, train, and evaluate custom neural network models. The platform provides an intuitive interface combined with powerful backend computation capabilities.',
    features: [
      'Drag-and-drop neural network builder with visual layer composition',
      'Real-time training metrics and loss visualization',
      'Support for multiple datasets including CSV and image formats',
      'Pre-trained model templates for quick prototyping',
      'Advanced hyperparameter tuning with grid search',
      'Export models to TensorFlow, PyTorch, and ONNX formats'
    ],
    technologies: ['Python', 'TensorFlow', 'React', 'Node.js', 'PostgreSQL'],
    impact: 'This platform was used by 50+ researchers across 5 universities, reducing model development time by an average of 40%. It facilitated the publication of 12 peer-reviewed papers in top-tier conferences.',
    challenges: 'The main challenges were handling real-time computation of large neural networks and optimizing memory usage. We solved this by implementing distributed computing with GPU acceleration and implementing efficient caching strategies.',
    link: 'neuralforge-demo.html'
  },
  algoflow: {
    title: 'AlgoFlow',
    category: 'Algorithms',
    image: 'algo.webp',
    overview: 'AlgoFlow is an interactive algorithm visualization platform that makes complex algorithms tangible and understandable. It features step-by-step execution, customizable inputs, and detailed explanations for various sorting, graph, and optimization algorithms.',
    features: [
      'Interactive visualization for 15+ algorithms',
      'Step-by-step execution with speed controls',
      'Real-time complexity analysis (time and space)',
      'Custom input generation and testing',
      'Algorithm comparison mode to see multiple solutions side-by-side',
      'Dark and light theme support'
    ],
    technologies: ['JavaScript', 'D3.js', 'Canvas API', 'HTML5', 'CSS3'],
    impact: 'Used by over 10,000 students to learn algorithms, with a 92% satisfaction rating. Teachers report 35% improvement in student understanding of algorithm concepts.',
    challenges: 'The challenge was creating smooth animations for complex algorithms while maintaining 60fps performance. We optimized using requestAnimationFrame and selective DOM updates.',
    link: 'algoflow-demo.html'
  },
  sentinelguard: {
    title: 'Sentinel Guard',
    category: 'Cybersecurity',
    image: 'senti.avif',
    overview: 'Sentinel Guard is a sophisticated threat detection system that monitors network activity in real-time to identify and prevent potential intrusions. It uses machine learning models to detect anomalous behavior patterns and provides instant alerts.',
    features: [
      'Real-time network packet inspection and analysis',
      'Anomaly detection using unsupervised machine learning',
      'Customizable alert rules and severity levels',
      'Detailed incident reporting and forensics',
      'Integration with SIEM platforms (Splunk, ELK)',
      'Dashboard with live threat intelligence maps'
    ],
    technologies: ['Python', 'C++', 'Machine Learning', 'Docker', 'Kafka', 'Elasticsearch'],
    impact: 'Deployed in 3 enterprises protecting over 50,000 endpoints. Detected and prevented 200+ successful intrusion attempts in the first year, saving the organizations an estimated $5M in potential damages.',
    challenges: 'The main challenge was reducing false positives while maintaining high detection accuracy. We implemented a multi-stage validation system and continuously refined our ML models with real-world data.',
    link: 'sentinelguard-demo.html'
  },
  datamesh: {
    title: 'DataMesh',
    category: 'Data Systems',
    image: 'data.png',
    overview: 'DataMesh is a distributed data platform built for modern data teams who need scalable ingestion, transformation, and analytics. It provides a decentralized data architecture that scales horizontally across teams and datasets.',
    features: [
      'Streaming data ingestion from multiple sources',
      'Distributed SQL query engine with sub-second latencies',
      'Automatic data quality checks and validation',
      'Data lineage tracking and governance',
      'Cost-optimized storage with automatic tiering',
      'REST API for programmatic access'
    ],
    technologies: ['Java', 'Apache Kafka', 'Apache Spark', 'Presto', 'MinIO'],
    impact: 'Reduced data pipeline processing time by 60% for a Fortune 500 company. Enabled real-time analytics enabling faster decision-making, leading to a 25% improvement in business KPIs.',
    challenges: 'Handling consistency in a distributed system and managing data skew during large joins. We implemented eventual consistency patterns and created adaptive partitioning strategies.',
    link: 'datamesh-demo.html'
  }
};

const modal = document.getElementById('caseStudyModal');
const modalClose = document.getElementById('modalClose');
const backdrop = document.querySelector('.modal-backdrop');

// Open modal when clicking "View Case Study"
document.querySelectorAll('.view-case-study').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const projectId = link.closest('.project-card').getAttribute('data-project');
    openCaseStudy(projectId);
  });
});

// Close modal
function closeCaseStudy() {
  modal.classList.remove('open');
  document.body.style.overflow = 'auto';
}

modalClose.addEventListener('click', closeCaseStudy);
backdrop.addEventListener('click', closeCaseStudy);

// Close on Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && modal.classList.contains('open')) {
    closeCaseStudy();
  }
});

// Open case study modal
function openCaseStudy(projectId) {
  const data = caseStudyData[projectId];
  if (!data) return;

  document.getElementById('modalTitle').textContent = data.title;
  document.getElementById('modalTag').textContent = data.category;
  
  // Populate image
  const modalImage = document.getElementById('modalImage');
  modalImage.innerHTML = `<img src="${data.image}" alt="${data.title}" />`;
  
  document.getElementById('modalOverview').textContent = data.overview;
  
  // Populate features
  const featuresList = document.getElementById('modalFeatures');
  featuresList.innerHTML = data.features.map(f => `<li>${f}</li>`).join('');
  
  // Populate technologies
  const techsDiv = document.getElementById('modalTechs');
  techsDiv.innerHTML = data.technologies.map(t => `<span>${t}</span>`).join('');
  
  document.getElementById('modalImpact').textContent = data.impact;
  document.getElementById('modalChallenges').textContent = data.challenges;
  
  // Update link — every project now has a real working demo file
  const projectLink = document.getElementById('modalLink');
  if (data.link) {
    projectLink.href = data.link;
    projectLink.style.display = '';
  } else {
    projectLink.style.display = 'none';
  }
  
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
  
  // Scroll modal to top
  document.querySelector('.modal-content').scrollTop = 0;
}
