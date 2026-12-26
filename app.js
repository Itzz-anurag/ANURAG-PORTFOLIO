// Define global theme rgb variables (used for canvas drawings and haptic overrides)
window.activeAccentPrimary = '124, 58, 237'; // Violet default
window.activeAccentSecondary = '6, 182, 212'; // Cyan default

// Force scroll to top on page refresh
if (history.scrollRestoration) {
  history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

document.addEventListener('DOMContentLoaded', () => {

  // --- Initialize Vector Icons ---
  lucide.createIcons();

  // --- Hero entry runs immediately on load ---

  // --- Native hardware-accelerated smooth scrolling is active ---

  // --- Device Capability Detection (Zero Lag Across Mobile, Tablet & Desktop) ---
  const isFinePointer = window.matchMedia
    ? window.matchMedia('(hover: hover) and (pointer: fine)').matches
    : window.innerWidth > 1024;
  const prefersReducedMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;
  const isLowEndDevice = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
    (navigator.deviceMemory && navigator.deviceMemory <= 4);

  // --- Shared Cached Section Bounds (eliminates scroll layout thrashing) ---
  let cachedSections = [];
  function refreshSectionBounds() {
    cachedSections = Array.from(document.querySelectorAll('section[id], header[id]')).map(el => ({
      id: el.getAttribute('id'),
      top: el.offsetTop,
      height: el.clientHeight
    }));
  }
  refreshSectionBounds();
  window.addEventListener('load', refreshSectionBounds, { passive: true });
  let boundsResizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(boundsResizeTimer);
    boundsResizeTimer = setTimeout(refreshSectionBounds, 200);
  }, { passive: true });

  // --- Custom Glow Cursor Logic (Fine-pointer desktop only, zero tween churn) ---
  const cursor = document.querySelector('.custom-cursor');
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');

  if (cursor && dot && ring && isFinePointer && !prefersReducedMotion) {
    const moveDotX = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power2.out' });
    const moveDotY = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power2.out' });
    const moveRingX = gsap.quickTo(ring, 'x', { duration: 0.22, ease: 'power2.out' });
    const moveRingY = gsap.quickTo(ring, 'y', { duration: 0.22, ease: 'power2.out' });

    document.addEventListener('mousemove', (e) => {
      moveDotX(e.clientX);
      moveDotY(e.clientY);
      moveRingX(e.clientX);
      moveRingY(e.clientY);
    }, { passive: true });

    document.addEventListener('mousedown', () => cursor.classList.add('active'), { passive: true });
    document.addEventListener('mouseup', () => cursor.classList.remove('active'), { passive: true });

    // Event delegation avoids attaching dozens of individual hover listeners
    const hoverSelector = 'a, button, .magnetic-btn, .skill-card, .service-card, .contact-card, .about-card, .social-icon-btn, .latest-card';
    document.addEventListener('pointerover', (e) => {
      if (e.target.closest(hoverSelector)) cursor.classList.add('hovered');
    }, { passive: true });
    document.addEventListener('pointerout', (e) => {
      if (e.target.closest(hoverSelector)) cursor.classList.remove('hovered');
    }, { passive: true });
  } else if (cursor) {
    cursor.style.display = 'none';
  }

  // --- Magnetic Buttons Effect (Desktop fine pointer only) ---
  const magneticBtns = document.querySelectorAll('.magnetic-btn');
  if (isFinePointer && !prefersReducedMotion) {
    magneticBtns.forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        
        gsap.to(btn, {
          x: x * 0.28,
          y: y * 0.28,
          duration: 0.28,
          ease: "power2.out",
          overwrite: 'auto'
        });
      }, { passive: true });
      
      btn.addEventListener('mouseleave', () => {
        gsap.to(btn, {
          x: 0,
          y: 0,
          duration: 0.4,
          ease: "elastic.out(1, 0.35)",
          overwrite: 'auto'
        });
      });
    });
  }

  // --- Sticky Navbar behavior (rAF throttled + passive, rock-solid on bounce scroll) ---
  let lastScrollTop = 0;
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  let mainScrollTicking = false;
  
  function onMainScroll() {
    const scrollTop = Math.max(0, window.pageYOffset || document.documentElement.scrollTop);
    const delta = scrollTop - lastScrollTop;
    if (navbar) {
      navbar.classList.toggle('scrolled', scrollTop > 50);
      // Only hide on deliberate downward scroll past 220px; immediately show on any upward scroll
      if (scrollTop <= 180 || delta < -6) {
        navbar.classList.remove('nav-hidden');
      } else if (delta > 12 && scrollTop > 220) {
        navbar.classList.add('nav-hidden');
      }
    }
    if (Math.abs(delta) > 4 || scrollTop <= 10) {
      lastScrollTop = scrollTop;
    }

    // Active nav highlight from cached bounds (no forced reflow)
    let current = '';
    const scrollPos = scrollTop + 140;
    for (let i = 0; i < cachedSections.length; i++) {
      const s = cachedSections[i];
      if (scrollPos >= s.top && scrollPos < s.top + s.height) {
        current = s.id;
      }
    }
    if (current) {
      navLinks.forEach(link => {
        const href = link.getAttribute('href') || '';
        link.classList.toggle('active', href.slice(1) === current);
      });
    }
    mainScrollTicking = false;
  }

  window.addEventListener('scroll', () => {
    if (!mainScrollTicking) {
      mainScrollTicking = true;
      requestAnimationFrame(onMainScroll);
    }
  }, { passive: true });

  // --- Mobile Drawer Menu toggle ---
  const menuToggle = document.querySelector('.mobile-menu-toggle');
  const drawer = document.querySelector('.mobile-drawer');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  if (menuToggle && drawer) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('active');
      drawer.classList.toggle('open');
      document.body.style.overflow = drawer.classList.contains('open') ? 'hidden' : '';
    });

    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.classList.remove('active');
        drawer.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  // --- Dynamic Github Activity Integration ---
  function initGithub() {
    const githubUser = 'Itzz-anurag';
    
    // Create static visual contribution map preview
    const contribGrid = document.getElementById('contrib-grid');
    if (contribGrid) {
      contribGrid.innerHTML = '';
      for (let i = 0; i < 28 * 7; i++) {
        const box = document.createElement('div');
        box.classList.add('contrib-box');
        
        // Populate with randomized GitHub-themed green/purple gradients
        const r = Math.random();
        if (r < 0.65) box.classList.add('lvl-0');
        else if (r < 0.8) box.classList.add('lvl-1');
        else if (r < 0.9) box.classList.add('lvl-2');
        else if (r < 0.97) box.classList.add('lvl-3');
        else box.classList.add('lvl-4');
        
        contribGrid.appendChild(box);
      }
    }

    // Fetch user details from Github API
    fetch(`https://api.github.com/users/${githubUser}`)
      .then(res => {
        if (!res.ok) throw new Error('API Rate Limit or Network Error');
        return res.json();
      })
      .then(data => {
        const avatar = document.getElementById('gh-avatar');
        const fallback = document.querySelector('.gh-fallback-icon');
        
        if (avatar && data.avatar_url) {
          avatar.src = data.avatar_url;
          avatar.classList.remove('hidden');
          if (fallback) fallback.classList.add('hidden');
        }
        
        document.getElementById('gh-name').innerText = data.name || 'Anurag Jha';
        document.getElementById('gh-repos-count').innerText = data.public_repos || '15';
        document.getElementById('gh-followers-count').innerText = data.followers || '4';
        document.getElementById('gh-following-count').innerText = data.following || '6';
        
        const bio = document.getElementById('gh-bio');
        if (bio) bio.innerText = data.bio || 'Full Stack Web Developer & Software Engineer';
      })
      .catch((err) => {
        console.warn('GitHub User Fetch Fallback Activated:', err);
        // Local fallback info
        document.getElementById('gh-repos-count').innerText = '12';
        document.getElementById('gh-followers-count').innerText = '5';
        document.getElementById('gh-following-count').innerText = '8';
        const bio = document.getElementById('gh-bio');
        if (bio) bio.innerText = 'Full Stack Web Developer building responsive interfaces and clean REST API systems.';
      });

    // Fetch repositories
    fetch(`https://api.github.com/users/${githubUser}/repos?sort=updated&per_page=4`)
      .then(res => {
        if (!res.ok) throw new Error('API Error');
        return res.json();
      })
      .then(repos => {
        const reposGrid = document.getElementById('repos-grid');
        if (reposGrid && repos.length > 0) {
          reposGrid.innerHTML = '';
          
          repos.forEach(repo => {
            const card = document.createElement('div');
            card.classList.add('repo-card');
            
            const lang = repo.language || 'JavaScript';
            const langColorClass = (lang === 'JavaScript' || lang === 'Node.js' || lang === 'CSS3') ? 'purple' : 'orange';
            
            card.innerHTML = `
              <div class="repo-header">
                <i data-lucide="folder" class="repo-icon"></i>
                <h4 class="repo-name">${repo.name}</h4>
              </div>
              <p class="repo-desc">${repo.description || 'Modern personal web application project built with efficiency and responsive elements.'}</p>
              <div class="repo-meta">
                <span class="repo-lang"><span class="lang-dot ${langColorClass}"></span>${lang}</span>
                <a href="${repo.html_url}" target="_blank" rel="noopener noreferrer" class="repo-link-btn">
                  <span>Repo</span>
                  <i data-lucide="external-link"></i>
                </a>
              </div>
            `;
            reposGrid.appendChild(card);
          });
          
          // Re-create newly injected vector icons
          lucide.createIcons();
          if (typeof initTiltEffect === 'function') {
            initTiltEffect();
          }
        }
      })
      .catch((err) => {
        console.warn('GitHub Repos Fetch Fallback:', err);
        // Fallback placeholder repos are already loaded statically in HTML
      });
  }
  
  initGithub();

  // --- GSAP Animations ---
  gsap.registerPlugin(ScrollTrigger);

  function animateHero() {
    if (prefersReducedMotion || typeof gsap === 'undefined') return;
    const heroTl = gsap.timeline({ defaults: { clearProps: 'opacity,transform' } });
    
    heroTl.from(".hero-greeting-badge", { opacity: 0, y: 24, duration: 0.65, ease: "power3.out" })
          .from(".hero-title", { opacity: 0, y: 24, duration: 0.65, ease: "power3.out" }, "-=0.5")
          .from(".hero-subtitle", { opacity: 0, y: 18, duration: 0.6, ease: "power3.out" }, "-=0.45")
          .from(".hero-description", { opacity: 0, y: 18, duration: 0.6, ease: "power3.out" }, "-=0.45")
          .from(".hero-ctas", { opacity: 0, y: 18, duration: 0.6, ease: "power3.out" }, "-=0.45")
          .from(".hero-socials", { opacity: 0, y: 18, duration: 0.6, ease: "power3.out" }, "-=0.45")
          .from(".profile-image-mask", { opacity: 0, scale: 0.96, duration: 0.8, ease: "power3.out" }, "-=0.8")
          .from(".profile-vertical-text", { opacity: 0, x: 16, duration: 0.7, ease: "power3.out" }, "-=0.65");
  }

  // Trigger hero entry immediately (zero artificial wait)
  animateHero();

  // Scroll reveal animations (run once per section)
  const animSections = [
    { id: "#about", targets: [".about-text-content", ".about-card"] },
    { id: "#timeline", targets: [".journey-card"] },
    { id: "#skills", targets: [".skill-card"] },
    { id: "#services", targets: [".service-card"] },
    { id: "#resume", targets: [".resume-info", ".resume-preview-card"] },
    { id: "#projects", targets: [".project-featured-card", ".coming-soon-card"] },
    { id: "#process", targets: [".process-card"] },
    { id: "#github", targets: [".github-stats-card", ".github-contrib-card", ".repo-card", ".repo-placeholder-card"] },
    { id: "#contact", targets: [".contact-card", ".contact-form-wrapper"] }
  ];

  // Respect reduced motion & guarantee zero stuck opacity:0 on fast scrolling
  if (!prefersReducedMotion && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    animSections.forEach(section => {
      const elements = document.querySelectorAll(`${section.id} ${section.targets.join(`, ${section.id} `)}`);
      if (elements.length > 0) {
        gsap.fromTo(
          elements,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: "power3.out",
            stagger: { amount: 0.25, from: "start" },
            clearProps: "opacity,transform",
            scrollTrigger: {
              trigger: section.id,
              start: "top 92%",
              once: true
            }
          }
        );
      }
    });

    // Safety net: after load + fonts/images settle, refresh ScrollTrigger & ensure nothing scrolled past stays invisible
    const ensureVisibleOnScroll = () => {
      ScrollTrigger.refresh();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      animSections.forEach(section => {
        const secEl = document.querySelector(section.id);
        if (!secEl) return;
        const rect = secEl.getBoundingClientRect();
        if (rect.top < vh * 0.98) {
          const els = secEl.querySelectorAll(section.targets.join(', '));
          els.forEach(el => {
            if (getComputedStyle(el).opacity === '0') {
              gsap.killTweensOf(el);
              el.style.opacity = '1';
              el.style.transform = '';
            }
          });
        }
      });
    };
    window.addEventListener('load', ensureVisibleOnScroll, { passive: true });
    setTimeout(ensureVisibleOnScroll, 1200);
  }

  // --- 1-Click Copy Email Button ---
  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const email = copyEmailBtn.getAttribute('data-email') || 'akrajjha@gmail.com';
      const label = copyEmailBtn.querySelector('span');
      const setCopied = () => {
        copyEmailBtn.classList.add('copied');
        if (label) label.textContent = 'Copied!';
        if (typeof window.triggerHaptic === 'function') window.triggerHaptic(15);
        setTimeout(() => {
          copyEmailBtn.classList.remove('copied');
          if (label) label.textContent = 'Copy';
        }, 2000);
      };
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
          setCopied();
        } else {
          const temp = document.createElement('textarea');
          temp.value = email;
          temp.style.position = 'fixed';
          temp.style.opacity = '0';
          document.body.appendChild(temp);
          temp.select();
          document.execCommand('copy');
          temp.remove();
          setCopied();
        }
      } catch (err) {
        if (label) label.textContent = 'Failed';
      }
    });
  }

  // --- Share Project Button (Event delegation so dynamic filter re-renders always work) ---
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('.share-project-btn');
    if (!btn) return;
    e.preventDefault();
    const url = btn.getAttribute('data-share-url') || window.location.href;
    const title = btn.getAttribute('data-share-title') || 'Anurag Jha Portfolio';
    const label = btn.querySelector('span');
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url);
      } else {
        const temp = document.createElement('textarea');
        temp.value = url;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        temp.remove();
      }
      if (label) {
        const oldText = label.textContent;
        label.textContent = 'Copied!';
        setTimeout(() => { label.textContent = oldText; }, 2200);
      }
    } catch (err) {
      // User cancelled share sheet
    }
  });

  // --- Programmatic Clicks Fallback for Project Links ---
  document.querySelectorAll('.project-actions a').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const url = btn.getAttribute('href');
      if (url && url !== '#') {
        e.preventDefault();
        window.open(url, '_blank');
      }
    });
  });

  // --- 'Added Soon' Interaction for Missing Repos ---
  document.querySelectorAll('.repos-soon-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const span = btn.querySelector('span');
      if (span && span.innerText !== 'Added Soon!') {
        const originalText = span.innerText;
        span.innerText = 'Added Soon!';
        btn.style.borderColor = 'var(--accent-secondary)';
        
        setTimeout(() => {
          span.innerText = originalText;
          btn.style.borderColor = '';
        }, 2500);
      }
    });
  });

  // --- Contact Form ---
  // If you want to connect EmailJS, fill in these three values from your EmailJS dashboard:
  const EMAILJS_PUBLIC_KEY = "vdwoctRpQTqhepzWN";    
  const EMAILJS_SERVICE_ID = "service_2faqn5f";    
  const EMAILJS_TEMPLATE_ID = "template_shti0ph";  

  // Initialize EmailJS if configured
  if (typeof emailjs !== 'undefined' && EMAILJS_PUBLIC_KEY !== 'YOUR_PUBLIC_KEY') {
    emailjs.init(EMAILJS_PUBLIC_KEY);
  }

  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const successMsg = document.querySelector('.success-message');
      const errorMsg = document.querySelector('.error-message');
      const submitBtn = document.querySelector('.form-submit-btn');
      
      submitBtn.setAttribute('disabled', 'true');
      submitBtn.querySelector('span').innerText = 'Sending...';

      // If EmailJS details are entered, use EmailJS
      if (typeof emailjs !== 'undefined' && EMAILJS_PUBLIC_KEY !== 'YOUR_PUBLIC_KEY' && EMAILJS_SERVICE_ID !== 'YOUR_SERVICE_ID' && EMAILJS_TEMPLATE_ID !== 'YOUR_TEMPLATE_ID') {
        emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, contactForm)
          .then(() => {
            showFormFeedback(true);
          })
          .catch((error) => {
            console.error('EmailJS Error:', error);
            showFormFeedback(false);
          });
      } else {
        // Fallback flow if EmailJS is not configured yet (Netlify with Formspree fallback)
        const formData = new FormData(contactForm);
        fetch('/', {
          method: 'POST',
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams(formData).toString()
        })
        .then(res => {
          if (!res.ok) throw new Error('Netlify redirect');
          showFormFeedback(true);
        })
        .catch(() => {
          fetch('https://formspree.io/f/mqakeaze', {
            method: 'POST',
            body: formData,
            headers: {
              'Accept': 'application/json'
            }
          })
          .then(response => {
            if (response.ok) {
              showFormFeedback(true);
            } else {
              showFormFeedback(false);
            }
          })
          .catch(() => {
            showFormFeedback(false);
          });
        });
      }

      function showFormFeedback(isSuccess) {
        submitBtn.removeAttribute('disabled');
        submitBtn.querySelector('span').innerText = 'Send Message';
        
        if (isSuccess) {
          successMsg.classList.remove('hidden');
          errorMsg.classList.add('hidden');
          contactForm.reset();
          setTimeout(() => successMsg.classList.add('hidden'), 5000);
          
          // Unlock achievement on success
          if (typeof unlockAchievement === 'function') {
            unlockAchievement('first_contact');
          }
        } else {
          errorMsg.classList.remove('hidden');
          successMsg.classList.add('hidden');
          setTimeout(() => errorMsg.classList.add('hidden'), 5000);
        }
      }
    });
  }

  // --- Back To Top button scroll ---
  const backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ==========================================================================
  // GAMIFIED ACHIEVEMENT SYSTEM LOGIC
  // ==========================================================================
  
  // 1. Achievements Config
  const achievements = [
    {
      id: 'hello_world',
      title: 'Hello World',
      desc: 'Opened Anurag\'s Portfolio for the first time.',
      icon: 'terminal'
    },
    {
      id: 'curriculum_vitae',
      title: 'Curriculum Vitae',
      desc: 'Downloaded or previewed Anurag\'s resume.',
      icon: 'file-text'
    },
    {
      id: 'deep_explorer',
      title: 'Deep Explorer',
      desc: 'Scrolled to the absolute bottom of the portfolio.',
      icon: 'compass'
    },
    {
      id: 'socializer',
      title: 'Socializer',
      desc: 'Visited any of Anurag\'s social profiles.',
      icon: 'share-2'
    },
    {
      id: 'curious_mind',
      title: 'Curious Mind',
      desc: 'Began typing in the contact form.',
      icon: 'edit-3'
    },
    {
      id: 'first_contact',
      title: 'First Contact',
      desc: 'Sent a message through the contact form.',
      icon: 'send'
    }
  ];

  // Get unlocked achievements from localStorage
  let unlockedAchievements = JSON.parse(localStorage.getItem('portfolio_achievements')) || [];

  // Render Achievements Grid
  const achievementsGrid = document.getElementById('achievements-grid');
  function renderAchievements() {
    if (!achievementsGrid) return;
    achievementsGrid.innerHTML = '';
    
    achievements.forEach(ach => {
      const isUnlocked = unlockedAchievements.includes(ach.id);
      const card = document.createElement('div');
      card.className = `achievement-badge-card ${isUnlocked ? 'unlocked' : 'locked'}`;
      card.id = `ach-card-${ach.id}`;
      
      card.innerHTML = `
        <div class="achievement-badge-icon">
          <i data-lucide="${isUnlocked ? ach.icon : 'lock'}"></i>
        </div>
        <div class="achievement-badge-info">
          <span class="achievement-badge-title">${isUnlocked ? ach.title : 'Locked Achievement'}</span>
          <span class="achievement-badge-desc">${ach.desc}</span>
        </div>
      `;
      achievementsGrid.appendChild(card);
    });
    
    // Re-create icons for dynamically inserted elements
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  // Trigger Toast Notification
  const toastContainer = document.querySelector('.achievement-toast-container');
  function triggerToast(achievement) {
    if (!toastContainer) return;
    
    const toast = document.createElement('div');
    toast.className = 'achievement-toast';
    
    toast.innerHTML = `
      <div class="achievement-toast-icon">
        <i data-lucide="${achievement.icon}"></i>
      </div>
      <div class="achievement-toast-content">
        <span class="achievement-toast-label">Achievement Unlocked!</span>
        <span class="achievement-toast-title">${achievement.title}</span>
        <span class="achievement-toast-desc">${achievement.desc}</span>
      </div>
    `;
    
    toastContainer.appendChild(toast);
    
    // Re-create Lucide icons for toast
    if (window.lucide) {
      window.lucide.createIcons();
    }
    
    // Remove toast after animation ends (5s total: 0.5s in + 4s wait + 0.5s out)
    setTimeout(() => {
      toast.remove();
    }, 5000);
  }

  // Unlock Achievement
  window.unlockAchievement = function(id) {
    if (unlockedAchievements.includes(id)) return;
    
    const ach = achievements.find(a => a.id === id);
    if (!ach) return;
    
    unlockedAchievements.push(id);
    localStorage.setItem('portfolio_achievements', JSON.stringify(unlockedAchievements));
    
    // Trigger toast notification
    triggerToast(ach);
    // Double pulse haptic vibration on mobile
    if (typeof window.triggerHaptic === 'function') {
      window.triggerHaptic([40, 50, 40]);
    }
    if (typeof window.playFanfareSound === 'function') {
      window.playFanfareSound();
    }
    
    // Re-render achievements list
    renderAchievements();
  };

  // Initialize and Bind Event Listeners
  function initAchievements() {
    renderAchievements();
    
    // Unlock "Hello World" on load
    setTimeout(() => {
      window.unlockAchievement('hello_world');
    }, 1500); // Trigger shortly after load
    
    // Resume Click Listeners
    const resumeBtns = [
      document.getElementById('preview-resume-btn'),
      document.querySelector('a[download="Anurag_Jha_Resume.pdf"]'),
      document.querySelector('.cert-view-btn')
    ];
    resumeBtns.forEach(btn => {
      if (btn) {
        btn.addEventListener('click', () => window.unlockAchievement('curriculum_vitae'));
      }
    });
    
    // Social Clicks
    const socialIcons = document.querySelectorAll('.social-icon-btn, .footer-social-links a');
    socialIcons.forEach(btn => {
      btn.addEventListener('click', () => window.unlockAchievement('socializer'));
    });
    
    // Curious Mind (typing in contact form)
    const formFields = document.querySelectorAll('#contact-form input, #contact-form textarea');
    formFields.forEach(field => {
      field.addEventListener('focus', () => window.unlockAchievement('curious_mind'), { once: true });
    });
    
    // Scroll Tracker (Deep Explorer) - passive
    let scrollTriggered = false;
    window.addEventListener('scroll', () => {
      if (scrollTriggered) return;
      if ((window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight - 15) {
        scrollTriggered = true;
        window.unlockAchievement('deep_explorer');
      }
    }, { passive: true });
  }

  initAchievements();

  // ==========================================================================
  // Developer Terminal CLI
  // ==========================================================================
  
  const terminalOverlay = document.getElementById('terminal-overlay');
  const terminalTrigger = document.getElementById('terminal-trigger-btn'); // Hero CTA button
  const terminalFab = document.getElementById('terminal-fab-btn'); // Floating action button
  const dockTerminalBtn = document.getElementById('dock-terminal-btn'); // Mobile dock button
  const terminalCloseBtn = document.getElementById('terminal-close-btn');
  const terminalCloseDot = document.getElementById('terminal-close-dot');
  const terminalInput = document.getElementById('terminal-input');
  const terminalHistory = document.getElementById('terminal-history');
  const terminalBody = document.getElementById('terminal-body');

  if (terminalOverlay) {
    
    // Toggle Terminal visibility
    function toggleTerminal() {
      terminalOverlay.classList.toggle('hidden');
      if (!terminalOverlay.classList.contains('hidden')) {
        document.body.style.overflow = 'hidden'; // Freeze background scroll
        setTimeout(() => terminalInput && terminalInput.focus(), 50); // Focus input
      } else {
        document.body.style.overflow = ''; // Restore scroll
        if (terminalInput) terminalInput.blur();
      }
    }

    if (terminalTrigger) terminalTrigger.addEventListener('click', toggleTerminal);
    if (terminalFab) terminalFab.addEventListener('click', toggleTerminal);
    if (dockTerminalBtn) dockTerminalBtn.addEventListener('click', toggleTerminal);
    if (terminalCloseBtn) terminalCloseBtn.addEventListener('click', toggleTerminal);
    if (terminalCloseDot) terminalCloseDot.addEventListener('click', toggleTerminal);

    // Click anywhere on terminal body to focus input
    if (terminalBody) {
      terminalBody.addEventListener('click', (e) => {
        if (e.target !== terminalInput) {
          terminalInput.focus();
        }
      });
    }

    // Toggle on hotkey backtick (`) or exit on ESC
    window.addEventListener('keydown', (e) => {
      if (e.key === '`') {
        e.preventDefault();
        toggleTerminal();
      } else if (e.key === 'Escape' && !terminalOverlay.classList.contains('hidden')) {
        toggleTerminal();
      }
    });

    // Helper to print lines in history
    function printLine(text, className = 'term-gray') {
      const p = document.createElement('p');
      p.className = className;
      p.innerHTML = text;
      terminalHistory.appendChild(p);
      
      // Auto scroll to bottom
      terminalBody.scrollTop = terminalBody.scrollHeight;
    }

    // Process Terminal Commands
    function processCommand(rawInput) {
      const input = rawInput.trim();
      if (input === '') return;

      // Print command inside console history
      const cmdLine = document.createElement('div');
      cmdLine.className = 'term-cmd-line';
      cmdLine.innerHTML = `<span class="terminal-prompt">anurag@portfolio:~$</span> <span class="term-bold">${input}</span>`;
      terminalHistory.appendChild(cmdLine);

      const parts = input.split(' ');
      const command = parts[0].toLowerCase();
      const args = parts.slice(1);

      switch (command) {
        case 'help':
          printLine('Available Commands:', 'term-cyan');
          printLine('  <span class="term-green">about</span>        - Short background about Anurag Jha.');
          printLine('  <span class="term-green">skills</span>       - Professional tech stacks & technologies.');
          printLine('  <span class="term-green">projects</span>     - Preview of featured coding projects.');
          printLine('  <span class="term-green">achievements</span> - Show current portfolio badge collections.');
          printLine('  <span class="term-green">unlock &lt;id&gt;</span>  - Secret developer easter egg to unlock a badge.');
          printLine('  <span class="term-green">clear</span>        - Clear terminal history log.');
          printLine('  <span class="term-green">exit</span>         - Close the developer console.');
          break;

        case 'about':
          printLine('Anurag Jha - Web, App & Game Developer', 'term-bold');
          printLine('Location: Patna, Bihar, India');
          printLine('PCM Science 12th Grad from VCPS, Vaishali.');
          printLine('Building modern web platforms, mobile apps, and interactive 2D/3D games.');
          break;

        case 'skills':
          printLine('Core Tech Stack & Proficiency:', 'term-bold');
          printLine('  - <span class="term-cyan">Web:</span> HTML5, CSS3, JavaScript ES6+, Tailwind CSS, Node.js, REST APIs');
          printLine('  - <span class="term-cyan">App:</span> Mobile UI, Cross-Platform Apps, PWAs, Offline Sync');
          printLine('  - <span class="term-cyan">Game:</span> Game Loops, HTML5 Canvas, Collision & Physics Simulations');
          printLine('  - <span class="term-cyan">Tools:</span> Git, GitHub, UI/UX Wireframing');
          break;

        case 'projects':
          printLine('Latest & Featured Projects:', 'term-bold');
          const cliProjects = Array.isArray(window.PORTFOLIO_PROJECTS) ? window.PORTFOLIO_PROJECTS : [];
          if (cliProjects.length > 0) {
            cliProjects.forEach((p, idx) => {
              const crown = p.isBest ? ' <span class="term-yellow">[👑 BEST OF ALL]</span>' : '';
              printLine(`  ${idx + 1}. <span class="term-cyan">${p.title}</span>${crown} [${(p.categoryLabel || p.category).toUpperCase()}] - ${p.subtitle}`);
            });
          } else {
            printLine('  No projects loaded yet. Add items to projects-data.js.');
          }
          break;

        case 'achievements':
          printLine('Portfolio Badge Achievements:', 'term-bold');
          const allAchievements = [
            { id: 'hello_world', name: 'Hello World' },
            { id: 'curriculum_vitae', name: 'Curriculum Vitae' },
            { id: 'deep_explorer', name: 'Deep Explorer' },
            { id: 'socializer', name: 'Socializer' },
            { id: 'curious_mind', name: 'Curious Mind' },
            { id: 'first_contact', name: 'First Contact' }
          ];
          const localUnlocked = JSON.parse(localStorage.getItem('portfolio_achievements')) || [];
          allAchievements.forEach(ach => {
            const unlocked = localUnlocked.includes(ach.id);
            if (unlocked) {
              printLine(`  [<span class="term-green">✓ UNLOCKED</span>] - <span class="term-bold">${ach.name}</span> (${ach.id})`);
            } else {
              printLine(`  [<span class="term-red">✗ LOCKED</span>]   - <span class="term-gray">${ach.name}</span> (${ach.id})`);
            }
          });
          break;

        case 'unlock':
          if (args.length === 0) {
            printLine('Usage: unlock &lt;achievement_id&gt;. Try: <span class="term-yellow">unlock deep_explorer</span>', 'term-red');
          } else {
            const targetId = args[0].trim();
            const achievementsIds = ['hello_world', 'curriculum_vitae', 'deep_explorer', 'socializer', 'curious_mind', 'first_contact'];
            if (achievementsIds.includes(targetId)) {
              if (window.unlockAchievement) {
                window.unlockAchievement(targetId);
                printLine(`Success! Secret code accepted. Unlocking: <span class="term-green">${targetId}</span>`, 'term-green');
              } else {
                printLine('Unlock engine error.', 'term-red');
              }
            } else {
              printLine(`Invalid achievement ID: "${targetId}". Type <span class="term-yellow">achievements</span> to see IDs.`, 'term-red');
            }
          }
          break;

        case 'clear':
          terminalHistory.innerHTML = '';
          break;

        case 'exit':
        case 'close':
          toggleTerminal();
          break;

        default:
          printLine(`Command not found: "${command}". Type <span class="term-yellow">help</span> to view available commands.`, 'term-red');
      }

      // Auto scroll to bottom
      terminalBody.scrollTop = terminalBody.scrollHeight;
    }

    // Input Keypress handler
    terminalInput.addEventListener('keydown', (e) => {
      // Trigger haptic vibration on mobile typing
      if (window.innerWidth <= 768 && typeof window.triggerHaptic === 'function') {
        window.triggerHaptic(10);
      }
      if (e.key === 'Enter') {
        const cmd = terminalInput.value;
        processCommand(cmd);
        terminalInput.value = ''; // Reset input
      }
    });
  }

  // ==========================================================================
  // Constellation Canvas Background
  // ==========================================================================
  
  const canvas = document.getElementById('constellation-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particlesArray = [];
    
    // Interactive mouse/touch coordinates
    let interactionNode = {
      x: null,
      y: null,
      radius: 150 // Radius of interaction
    };
    
    // Performance scaling configurations based on screen size & hardware (zero lag on any device)
    const getParticleConfig = () => {
      const w = window.innerWidth;
      if (w <= 480) return { count: isLowEndDevice ? 12 : 16, dist: 72 };
      if (w <= 768) return { count: isLowEndDevice ? 18 : 24, dist: 85 };
      if (w <= 1024) return { count: isLowEndDevice ? 28 : 40, dist: 100 };
      return { count: isLowEndDevice ? 42 : 68, dist: 118 };
    };
    let initialCfg = getParticleConfig();
    let maxParticles = initialCfg.count;
    let maxLinkDistance = initialCfg.dist;
    let maxLinkDistSq = maxLinkDistance * maxLinkDistance;
    let lastCanvasW = window.innerWidth;
    let lastCanvasH = window.innerHeight;
    
    let canvasLogicalW = window.innerWidth;
    let canvasLogicalH = window.innerHeight;
    
    // Update sizing on resize (ignore tiny mobile URL-bar height shifts to prevent scroll jank)
    function resizeCanvas(forceInit = false) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const widthChanged = Math.abs(w - lastCanvasW) > 10;
      const majorHeightChange = Math.abs(h - lastCanvasH) > 120;

      const dpr = w <= 768 ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      canvasLogicalW = w;
      canvasLogicalH = h;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      
      // Re-scale variables
      const cfg = getParticleConfig();
      maxParticles = cfg.count;
      maxLinkDistance = cfg.dist;
      maxLinkDistSq = maxLinkDistance * maxLinkDistance;
      
      if (forceInit || widthChanged || majorHeightChange) {
        lastCanvasW = w;
        lastCanvasH = h;
        initParticles();
      }
    }
    
    window.addEventListener('resize', () => resizeCanvas(false), { passive: true });
    
    // Track cursor movement
    window.addEventListener('mousemove', (e) => {
      interactionNode.x = e.clientX;
      interactionNode.y = e.clientY;
    }, { passive: true });
    
    // Reset cursor coordinates when leaving window
    window.addEventListener('mouseout', () => {
      interactionNode.x = null;
      interactionNode.y = null;
    });
    
    // Support mobile touch gestures/swipes (passive so scroll never lags)
    window.addEventListener('touchmove', (e) => {
      if (e.touches && e.touches.length > 0) {
        interactionNode.x = e.touches[0].clientX;
        interactionNode.y = e.touches[0].clientY;
      }
    }, { passive: true });
    
    window.addEventListener('touchend', () => {
      interactionNode.x = null;
      interactionNode.y = null;
    }, { passive: true });
    
    // Particle constructor class
    class Particle {
      constructor(x, y, directionX, directionY, size, color) {
        this.x = x;
        this.y = y;
        this.directionX = directionX;
        this.directionY = directionY;
        this.size = size;
        this.color = color;
      }
      
      // Render particle node
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
        const colorVal = this.color === 'primary' ? window.activeAccentPrimary : window.activeAccentSecondary;
        ctx.fillStyle = `rgba(${colorVal}, 0.35)`;
        ctx.fill();
      }
      
      // Update particle physics
      update() {
        // Bounce on boundary collisions (logical CSS dimensions match DPR transform)
        if (this.x > canvasLogicalW || this.x < 0) {
          this.directionX = -this.directionX;
        }
        if (this.y > canvasLogicalH || this.y < 0) {
          this.directionY = -this.directionY;
        }
        
        // Gravity attraction / magnetic pull towards cursor/touch
        if (interactionNode.x !== null && interactionNode.y !== null) {
          let dx = interactionNode.x - this.x;
          let dy = interactionNode.y - this.y;
          let distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < interactionNode.radius) {
            // Apply slight gravitational pull towards mouse
            this.x += dx * 0.02;
            this.y += dy * 0.02;
          }
        }
        
        // Move particle
        this.x += this.directionX;
        this.y += this.directionY;
        
        this.draw();
      }
    }
    
    // Populate particle cluster
    function initParticles() {
      particlesArray = [];
      let sizeScale = window.innerWidth > 768 ? 1 : 0.8;
      
      for (let i = 0; i < maxParticles; i++) {
        let size = (Math.random() * 2 + 1) * sizeScale;
        let x = Math.random() * (canvasLogicalW - size * 2) + size;
        let y = Math.random() * (canvasLogicalH - size * 2) + size;
        
        // Random directions (slower for mobile to improve battery and CPU profiles)
        let speedMultiplier = window.innerWidth > 768 ? 0.6 : 0.35;
        let directionX = (Math.random() * 2 - 1) * speedMultiplier;
        let directionY = (Math.random() * 2 - 1) * speedMultiplier;
        
        // Dynamic pastel color values combining cyan and violet
        let randColor = Math.random() > 0.5 ? 'secondary' : 'primary';
        
        particlesArray.push(new Particle(x, y, directionX, directionY, size, randColor));
      }
    }
    
    // Check connections and draw glowing grid lines (squared-distance avoids sqrt bottleneck on phones)
    function connectParticles() {
      const interactDistSq = interactionNode.radius * interactionNode.radius;
      for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a + 1; b < particlesArray.length; b++) {
          let dx = particlesArray[a].x - particlesArray[b].x;
          let dy = particlesArray[a].y - particlesArray[b].y;
          let distSq = dx * dx + dy * dy;
          
          if (distSq < maxLinkDistSq) {
            let opacity = (1 - (Math.sqrt(distSq) / maxLinkDistance)) * 0.15;
            
            // Draw link line
            ctx.strokeStyle = `rgba(${window.activeAccentPrimary}, ${opacity})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
            ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
            ctx.stroke();
          }
        }
        
        // Connect nodes directly to cursor/touch point if nearby
        if (interactionNode.x !== null && interactionNode.y !== null) {
          let dx = particlesArray[a].x - interactionNode.x;
          let dy = particlesArray[a].y - interactionNode.y;
          let distSq = dx * dx + dy * dy;
          
          if (distSq < interactDistSq) {
            let opacity = (1 - (Math.sqrt(distSq) / interactionNode.radius)) * 0.25;
            ctx.strokeStyle = `rgba(${window.activeAccentSecondary}, ${opacity})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
            ctx.lineTo(interactionNode.x, interactionNode.y);
            ctx.stroke();
          }
        }
      }
    }
    
    // Main animation loop (guarded so loops never stack on mobile app switching)
    let animationFrameId = null;
    function animate() {
      ctx.clearRect(0, 0, canvasLogicalW, canvasLogicalH);
      
      for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
      }
      
      connectParticles();
      if (!prefersReducedMotion) {
        animationFrameId = requestAnimationFrame(animate);
      }
    }
    
    // Stop rendering when tab is hidden to save phone battery and RAM
    document.addEventListener('visibilitychange', () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
      if (!document.hidden) {
        animate();
      }
    });
    
    // Initialize
    resizeCanvas(true);
    animate();
  }

  // ==========================================================================
  // Card 3D Hover Tilt (desktop only)
  // ==========================================================================
  
  window.initTiltEffect = function() {
    // Only enable on fine-pointer desktops without reduced-motion preference
    if (!isFinePointer || prefersReducedMotion) return;
    
    const tiltCards = document.querySelectorAll(
      '.about-card, .skill-card, .service-card, .repo-card, .achievement-badge-card'
    );
    
    tiltCards.forEach(card => {
      // Avoid double binding event listeners if called multiple times (e.g. on Github repos reload)
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = 'true';
      
      // Inject specular shine glass layer dynamically if not present
      if (!card.querySelector('.card-shine')) {
        const shine = document.createElement('div');
        shine.className = 'card-shine';
        card.appendChild(shine);
      }
      
      const shine = card.querySelector('.card-shine');
      
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        
        // Relative mouse coordinates
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Offset percentage from center (-0.5 to 0.5)
        const px = (x / rect.width) - 0.5;
        const py = (y / rect.height) - 0.5;
        
        // Convert to subtle 3D angles (cap at 8 degrees)
        const maxTilt = 8;
        const rotateX = -py * maxTilt;
        const rotateY = px * maxTilt;
        
        // Apply 3D perspective transformations
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        
        // Update specular shine gradient follow path
        if (shine) {
          shine.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(255, 255, 255, 0.08) 0%, transparent 65%)`;
        }
      });
      
      card.addEventListener('mouseleave', () => {
        // Return to flat state smoothly
        card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg)`;
        
        // Reset shine coordinates
        if (shine) {
          shine.style.background = ``;
        }
      });
    });
  };

  // Run on start
  window.initTiltEffect();

  // ==========================================================================
  // Cursor Trail & Click Ripple (desktop only)
  // ==========================================================================
  
  if (isFinePointer && !prefersReducedMotion && !isLowEndDevice) {
    let mouseMoveCount = 0;
    
    window.addEventListener('mousemove', (e) => {
      // Throttle particle emissions: only spawn a dot every 5th mouse move to protect performance
      mouseMoveCount++;
      if (mouseMoveCount % 5 !== 0) return;
      
      const dot = document.createElement('div');
      dot.className = 'cursor-trail-dot';
      
      // Alternate colors (cyan and purple) for visual aesthetics
      const useCyan = Math.random() > 0.5;
      dot.style.background = useCyan ? 'var(--accent-secondary)' : 'var(--accent-primary)';
      dot.style.boxShadow = useCyan ? '0 0 8px var(--accent-secondary)' : '0 0 8px var(--accent-primary)';
      
      // Position using pageCoordinates to account for page scrolls
      dot.style.left = `${e.pageX}px`;
      dot.style.top = `${e.pageY}px`;
      
      document.body.appendChild(dot);
      
      // Clean up DOM after animation completes (600ms)
      setTimeout(() => {
        dot.remove();
      }, 600);
    }, { passive: true });
    
    window.addEventListener('click', (e) => {
      const ripple = document.createElement('div');
      ripple.className = 'cursor-ripple';
      
      // Position ripple at click point
      ripple.style.left = `${e.pageX}px`;
      ripple.style.top = `${e.pageY}px`;
      
      document.body.appendChild(ripple);
      
      // Clean up DOM after animation completes (800ms)
      setTimeout(() => {
        ripple.remove();
      }, 800);
    }, { passive: true });
  }

  // ==========================================================================
  // Mobile Bottom Dock, Haptics & Tilt Parallax
  // ==========================================================================
  
  // Define global haptic trigger function (runs on browser vibration API)
  window.triggerHaptic = function(duration = 15) {
    if (navigator.vibrate) {
      navigator.vibrate(duration);
    }
  };

  const dockContainer = document.getElementById('mobile-nav-dock');
  if (dockContainer) {
    const dockItems = dockContainer.querySelectorAll('.dock-item');
    const dockTerminalBtn = document.getElementById('dock-terminal-btn');
    
    // Bind click events on mobile tab indicators
    dockItems.forEach(item => {
      if (item === dockTerminalBtn) return;
      const targetId = item.getAttribute('href');
      if (!targetId || !targetId.startsWith('#')) return;
      
      item.addEventListener('click', (e) => {
        e.preventDefault();
        window.triggerHaptic(15); // short click buzz
        
        const targetSection = document.querySelector(targetId);
        if (targetSection) {
          targetSection.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
    
    // Terminal dock trigger binds directly to console toggle overlay
    if (dockTerminalBtn) {
      dockTerminalBtn.addEventListener('click', (e) => {
        e.preventDefault();
        window.triggerHaptic(20);
        
        const overlay = document.getElementById('terminal-overlay');
        const input = document.getElementById('terminal-input');
        if (overlay && input) {
          overlay.classList.toggle('hidden');
          if (!overlay.classList.contains('hidden')) {
            document.body.style.overflow = 'hidden';
            setTimeout(() => input.focus(), 50);
          } else {
            document.body.style.overflow = '';
            input.blur();
          }
        }
      });
    }
    
    // Active Scroll syncing & Smart Mobile Dock (hide gently on scroll down, reappear on scroll up or stop)
    let lastScrollY = window.scrollY;
    let dockScrollTicking = false;
    let dockShowTimer = null;
    
    window.addEventListener('scroll', () => {
      if (window.innerWidth > 768 || dockScrollTicking) return;
      dockScrollTicking = true;
      requestAnimationFrame(() => {
        const currentScrollY = Math.max(0, window.scrollY);
        const scrollDelta = currentScrollY - lastScrollY;
        const isAtBottom = (window.innerHeight + currentScrollY) >= (document.documentElement.scrollHeight - 40);

        if (currentScrollY <= 40 || isAtBottom || scrollDelta < -6) {
          dockContainer.classList.remove('dock-hidden');
        } else if (currentScrollY > 120 && scrollDelta > 12) {
          dockContainer.classList.add('dock-hidden');
        }

        // Always reappear cleanly shortly after scrolling stops
        clearTimeout(dockShowTimer);
        dockShowTimer = setTimeout(() => {
          dockContainer.classList.remove('dock-hidden');
        }, 420);

        if (Math.abs(scrollDelta) > 4 || currentScrollY <= 10) {
          lastScrollY = currentScrollY;
        }
        
        let currentSec = 'home';
        for (let i = 0; i < cachedSections.length; i++) {
          const s = cachedSections[i];
          if (currentScrollY >= (s.top - s.height / 3.5)) {
            currentSec = s.id;
          }
        }
        
        dockItems.forEach(item => {
          if (item === dockTerminalBtn) return;
          const href = item.getAttribute('href');
          if (!href || !href.startsWith('#')) return;
          item.classList.toggle('active', href.replace('#', '') === currentSec);
        });
        dockScrollTicking = false;
      });
    }, { passive: true });
  }

  // Gyroscope orientation background translation (mobile-only, rAF throttled)
  if (window.DeviceOrientationEvent && !isFinePointer && !prefersReducedMotion && !isLowEndDevice) {
    const glowLayer = document.querySelector('.bg-glow-layer');
    let gyroPending = false;
    let targetX = 0;
    let targetY = 0;
    window.addEventListener('deviceorientation', (e) => {
      if (!glowLayer) return;
      targetX = Math.max(-18, Math.min(18, (e.gamma || 0) * 0.35));
      targetY = Math.max(-18, Math.min(18, ((e.beta || 0) - 45) * 0.35));
      if (!gyroPending) {
        gyroPending = true;
        requestAnimationFrame(() => {
          glowLayer.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
          gyroPending = false;
        });
      }
    }, { passive: true });
  }

  // ==========================================================================
  // Scroll Progress Bar
  // ==========================================================================
  
  const scrollProgressBar = document.getElementById('scroll-progress');
  if (scrollProgressBar) {
    let progressTicking = false;
    window.addEventListener('scroll', () => {
      if (progressTicking) return;
      progressTicking = true;
      requestAnimationFrame(() => {
        const totalScrollable = document.documentElement.scrollHeight - window.innerHeight;
        const progressPercent = totalScrollable > 0 ? (window.scrollY / totalScrollable) * 100 : 0;
        scrollProgressBar.style.width = `${progressPercent}%`;
        progressTicking = false;
      });
    }, { passive: true });
  }

  // ==========================================================================
  // Theme Accent Presets
  // ==========================================================================
  
  const themeWidget = document.getElementById('theme-widget');
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const themeOptions = document.getElementById('theme-options');
  const themeDots = document.querySelectorAll('.theme-dot');

  // RGB presets mapping for dynamically changing canvas drawing colors
  const themeRgbPresets = {
    default: { primary: '124, 58, 237', secondary: '6, 182, 212' },
    emerald: { primary: '5, 150, 105', secondary: '16, 185, 129' },
    amber: { primary: '217, 119, 6', secondary: '245, 158, 11' },
    rose: { primary: '225, 29, 72', secondary: '244, 63, 94' },
    love: { primary: '236, 72, 153', secondary: '244, 63, 94' },
    cyan: { primary: '6, 182, 212', secondary: '59, 130, 246' },
    sunset: { primary: '249, 115, 22', secondary: '239, 68, 68' },
    midnight: { primary: '139, 92, 246', secondary: '217, 70, 239' },
    matrix: { primary: '34, 197, 94', secondary: '22, 163, 74' },
    nord: { primary: '136, 192, 208', secondary: '129, 161, 193' },
    dracula: { primary: '189, 147, 249', secondary: '255, 121, 198' },
    cyberpunk: { primary: '250, 204, 21', secondary: '0, 240, 255' },
    synthwave: { primary: '244, 63, 94', secondary: '251, 146, 60' }
  };

  function launchFloatingHearts() {
    const heartSymbols = ['💖', '💕', '✨', '🌸', '❤️'];
    for (let i = 0; i < 20; i++) {
      const heart = document.createElement('span');
      heart.textContent = heartSymbols[Math.floor(Math.random() * heartSymbols.length)];
      heart.style.position = 'fixed';
      heart.style.left = (Math.random() * 92) + 'vw';
      heart.style.bottom = '-20px';
      heart.style.fontSize = (Math.random() * 16 + 14) + 'px';
      heart.style.pointerEvents = 'none';
      heart.style.zIndex = '999999';
      heart.style.transition = `all ${(Math.random() * 2 + 2.5)}s cubic-bezier(0.2, 0.8, 0.3, 1)`;
      heart.style.opacity = '1';
      document.body.appendChild(heart);
      
      setTimeout(() => {
        heart.style.transform = `translate(${(Math.random() * 80 - 40)}px, -${window.innerHeight + 60}px) rotate(${(Math.random() * 60 - 30)}deg) scale(1.2)`;
        heart.style.opacity = '0';
      }, 50);
      
      setTimeout(() => heart.remove(), 4000);
    }
  }

  if (themeWidget && themeToggleBtn && themeOptions) {
    // Open theme options panel
    themeToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      themeOptions.classList.toggle('hidden');
      if (typeof window.triggerHaptic === 'function') {
        window.triggerHaptic(15);
      }
    });

    // Close theme panel when clicking elsewhere
    document.addEventListener('click', (e) => {
      if (!themeWidget.contains(e.target)) {
        themeOptions.classList.add('hidden');
      }
    });

    // Handle theme dot selection click
    themeDots.forEach(dot => {
      dot.addEventListener('click', () => {
        const themeId = dot.getAttribute('data-theme');
        
        // Remove active class from all dots
        themeDots.forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
        
        // Apply theme to body
        if (themeId === 'default') {
          document.body.removeAttribute('data-theme');
        } else {
          document.body.setAttribute('data-theme', themeId);
        }
        
        // Update global color variables for the canvas particles & clear any custom inline override
        const colors = themeRgbPresets[themeId] || themeRgbPresets.default;
        window.activeAccentPrimary = colors.primary;
        window.activeAccentSecondary = colors.secondary;
        document.documentElement.style.removeProperty('--accent-primary');
        document.documentElement.style.removeProperty('--accent-primary-rgb');
        document.documentElement.style.removeProperty('--accent-secondary-rgb');
        
        // Special delight animation for Love theme
        if (themeId === 'love') {
          launchFloatingHearts();
        }

        // Redraw radar chart with new accent
        if (typeof window.redrawSkillRadar === 'function') {
          window.redrawSkillRadar();
        }

        // Save preset selection
        localStorage.setItem('portfolio_theme', themeId);
        themeOptions.classList.add('hidden');
        
        if (typeof window.triggerHaptic === 'function') {
          window.triggerHaptic(25);
        }
      });
    });

    // Load saved theme choice
    const savedTheme = localStorage.getItem('portfolio_theme');
    if (savedTheme && savedTheme !== 'default') {
      const activeDot = document.querySelector(`.theme-dot[data-theme="${savedTheme}"]`);
      if (activeDot) {
        themeDots.forEach(d => d.classList.remove('active'));
        activeDot.classList.add('active');
        document.body.setAttribute('data-theme', savedTheme);
        
        const colors = themeRgbPresets[savedTheme] || themeRgbPresets.default;
        window.activeAccentPrimary = colors.primary;
        window.activeAccentSecondary = colors.secondary;
      }
    }
  }

  // ==========================================================================
  // Projects Hub & Latest Projects Grid
  // ==========================================================================
  const allProjects = Array.isArray(window.PORTFOLIO_PROJECTS) ? window.PORTFOLIO_PROJECTS : [];
  const latestGrid = document.getElementById('latest-projects-grid');
  const moreProjectsGrid = document.getElementById('more-projects-grid');
  const latestFilterBtns = document.querySelectorAll('.latest-filter-btn');
  const disciplinePills = document.querySelectorAll('.discipline-pill[data-jump-filter]');
  const categoryIconMap = { web: 'globe', app: 'smartphone', game: 'gamepad-2', physics: 'atom' };
  const categoryLabelMap = { web: 'Web', app: 'App', game: 'Game', physics: 'Physics' };

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function buildCompactProjectCard(proj, extraClass = '') {
    const cat = (proj.category || 'web').toLowerCase();
    const catLabel = proj.categoryLabel || categoryLabelMap[cat] || 'Project';
    const catIcon = categoryIconMap[cat] || 'folder';
    const techList = Array.isArray(proj.tech) ? proj.tech.slice(0, 3) : [];
    const safeTitle = escapeHtml(proj.title);
    const safeDesc = escapeHtml(proj.description || proj.subtitle || '');
    const safeDate = escapeHtml(proj.date || '');
    const hasImg = Boolean(proj.image);
    const fallbackIcon = escapeHtml(proj.icon || catIcon);

    const mediaHtml = hasImg
      ? `<img src="${escapeHtml(proj.image)}" alt="${safeTitle}" class="latest-card-img" loading="lazy">`
      : `<div class="latest-card-fallback"><i data-lucide="${fallbackIcon}"></i></div>`;

    const isBest = Boolean(proj.isBest);
    const bestBadgeLabel = escapeHtml(proj.bestBadge || 'Best of All');
    const bestTagline = escapeHtml(proj.bestTagline || 'Best Project So Far');
    const bestRibbon = isBest
      ? `<div class="latest-best-ribbon"><i data-lucide="crown"></i><span>${bestBadgeLabel}</span></div>`
      : '';
    const newBadge = isBest
      ? `<span class="latest-best-pill"><i data-lucide="crown"></i><span>${bestBadgeLabel}</span></span>`
      : (proj.isNew ? `<span class="latest-new-pill">NEW</span>` : '');
    const bestNote = isBest
      ? `<div class="latest-best-note"><i data-lucide="trophy"></i><span>${bestTagline} &bull; #1 Flagship Pick</span></div>`
      : '';
    const actionLabel = isBest
      ? 'Open & Try Now'
      : (cat === 'game' ? 'Play Game Now' : 'Open & Use App');
    const actionIcon = isBest
      ? 'external-link'
      : (cat === 'game' ? 'gamepad-2' : 'external-link');
    const liveBtn = proj.liveUrl
      ? `<a href="${escapeHtml(proj.liveUrl)}" target="_blank" rel="noopener noreferrer" class="latest-action-btn ${isBest ? 'best-primary' : 'primary'}"><i data-lucide="${actionIcon}"></i><span>${actionLabel}</span></a>`
      : `<span class="latest-action-btn ghost" style="flex:1; opacity:0.65; cursor:default;"><span>Coming Soon</span></span>`;
    const githubSvg = '<svg class="lucide" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"></path><path d="M9 18c-4.51 2-5-2-7-2"></path></svg>';
    const ghBtn = proj.githubUrl
      ? `<a href="${escapeHtml(proj.githubUrl)}" target="_blank" rel="noopener noreferrer" class="latest-action-btn ghost" aria-label="${safeTitle} GitHub Repository" title="View Source Code on GitHub">${githubSvg}<span>Code</span></a>`
      : `<button type="button" class="latest-action-btn ghost share-project-btn" data-share-url="${escapeHtml(proj.liveUrl || window.location.href)}" data-share-title="${safeTitle}" aria-label="Share ${safeTitle}" title="Share Project"><i data-lucide="share-2"></i><span>Share</span></button>`;

    return `
      <article class="latest-card ${isBest ? 'is-best-card' : ''} ${extraClass}" data-category="${escapeHtml(cat)}">
        <div class="latest-card-media">
          ${mediaHtml}
          ${bestRibbon}
          <div class="latest-card-badges">
            <span class="latest-cat-pill cat-${escapeHtml(cat)}"><i data-lucide="${escapeHtml(catIcon)}"></i>${escapeHtml(catLabel)}</span>
            ${newBadge}
          </div>
        </div>
        <div class="latest-card-body">
          ${bestNote}
          <div class="latest-card-title-row">
            <h3 class="latest-card-title">${safeTitle}</h3>
            ${safeDate ? `<span class="latest-card-date">${safeDate}</span>` : ''}
          </div>
          <p class="latest-card-desc">${safeDesc}</p>
          <div class="latest-card-tech">
            ${techList.map(t => `<span class="latest-tech-chip">${escapeHtml(t)}</span>`).join('')}
          </div>
          <div class="latest-card-actions">
            ${liveBtn}
            ${ghBtn}
          </div>
        </div>
      </article>
    `;
  }

  function syncProjectCounts() {
    const counts = { all: allProjects.length, web: 0, app: 0, game: 0, physics: 0 };
    allProjects.forEach(p => {
      const c = (p.category || 'web').toLowerCase();
      if (Object.prototype.hasOwnProperty.call(counts, c)) counts[c]++;
    });
    Object.keys(counts).forEach(key => {
      document.querySelectorAll(`[data-count-for="${key}"], [data-proj-count="${key}"]`).forEach(el => {
        el.textContent = counts[key];
      });
    });
  }

  function renderLatestProjects(filter = 'all') {
    if (!latestGrid) return;
    const latestPool = allProjects.filter(p => p.isLatest !== false);
    const filtered = filter === 'all'
      ? latestPool
      : latestPool.filter(p => (p.category || '').toLowerCase() === filter);

    if (filtered.length === 0) {
      const label = categoryLabelMap[filter] || filter;
      const icon = categoryIconMap[filter] || 'sparkles';
      latestGrid.innerHTML = `
        <div class="latest-empty-state">
          <div class="latest-empty-icon"><i data-lucide="${icon}"></i></div>
          <h3>${escapeHtml(label)} Projects Dropping Soon</h3>
          <p>Naye ${escapeHtml(label.toLowerCase())} builds abhi cooking stage mein hain — bahut jald yahan sabse upar dikhenge!</p>
          <button type="button" class="latest-filter-btn active" id="latest-reset-all-btn">Show All Latest</button>
        </div>
      `;
      const resetBtn = document.getElementById('latest-reset-all-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => setLatestFilter('all'));
      }
    } else {
      latestGrid.innerHTML = filtered.map(p => buildCompactProjectCard(p)).join('');
    }

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
    if (typeof gsap !== 'undefined') {
      gsap.fromTo('#latest-projects-grid .latest-card, #latest-projects-grid .latest-empty-state',
        { opacity: 0, y: 16, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.35, stagger: 0.06, ease: 'power2.out' }
      );
    }
  }

  function setLatestFilter(filterVal) {
    latestFilterBtns.forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-latest-filter') === filterVal);
    });
    renderLatestProjects(filterVal);
  }

  function renderExtraProjects() {
    if (!moreProjectsGrid) return;
    const extras = allProjects.filter(p => !p.featuredInHtml);
    if (extras.length === 0) {
      moreProjectsGrid.innerHTML = '';
      return;
    }
    moreProjectsGrid.innerHTML = extras.map(p => buildCompactProjectCard(p, 'dynamic-project-card')).join('');
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  // Initialize Latest Hub & Extra Archive
  syncProjectCounts();
  renderExtraProjects();
  renderLatestProjects('all');

  latestFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (typeof window.triggerHaptic === 'function') window.triggerHaptic(12);
      setLatestFilter(btn.getAttribute('data-latest-filter') || 'all');
    });
  });

  // Hero discipline pills jump smoothly & auto-filter Latest Projects
  disciplinePills.forEach(pill => {
    pill.addEventListener('click', () => {
      if (typeof window.triggerHaptic === 'function') window.triggerHaptic(15);
      const targetFilter = pill.getAttribute('data-jump-filter') || 'all';
      setLatestFilter(targetFilter);
      const latestSection = document.getElementById('latest-projects');
      if (latestSection) {
        latestSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ==========================================================================
  // Project Category Filters
  // ==========================================================================
  
  const filterBtns = document.querySelectorAll('.projects-filter-bar .filter-btn');

  if (filterBtns.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        if (typeof window.triggerHaptic === 'function') {
          window.triggerHaptic(15);
        }
        
        // Remove active class from buttons
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const filterVal = btn.getAttribute('data-filter');
        const projectCards = document.querySelectorAll('.project-featured-card, .dynamic-project-card, .coming-soon-card');
        
        projectCards.forEach(card => {
          const cardCategory = card.getAttribute('data-category');
          
          if (filterVal === 'all' || cardCategory === filterVal) {
            card.classList.remove('project-hide');
            card.style.display = '';
            if (typeof gsap !== 'undefined') {
              gsap.fromTo(card, { scale: 0.96, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: 'power2.out' });
            }
          } else {
            card.classList.add('project-hide');
            card.style.display = 'none';
          }
        });
      });
    });
  }

  // ==========================================================================
  // Portfolio Helper Chat Widget
  // ==========================================================================
  
  const aiFloatingBtn = document.getElementById('ai-floating-btn');
  const aiChatPanel = document.getElementById('ai-chat-panel');
  const aiCloseBtn = document.getElementById('ai-close-btn');
  const aiChatBody = document.getElementById('ai-chat-body');
  const aiChatInput = document.getElementById('ai-chat-input');
  const aiSendBtn = document.getElementById('ai-send-btn');
  const promptChips = document.querySelectorAll('.prompt-chip');

  if (aiFloatingBtn && aiChatPanel && aiCloseBtn) {
    // Open/Close AI Chat Panel
    aiFloatingBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      aiChatPanel.classList.toggle('hidden');
      if (!aiChatPanel.classList.contains('hidden')) {
        aiChatInput.focus();
        // Remove pulsing notification badge since user opened it
        const pulse = aiFloatingBtn.querySelector('.ai-pulse');
        if (pulse) pulse.remove();
      }
      if (typeof window.triggerHaptic === 'function') {
        window.triggerHaptic(15);
      }
    });

    aiCloseBtn.addEventListener('click', () => {
      aiChatPanel.classList.add('hidden');
      if (typeof window.triggerHaptic === 'function') {
        window.triggerHaptic(10);
      }
    });

    // Handle suggestion chips click
    promptChips.forEach(chip => {
      chip.addEventListener('click', () => {
        const question = chip.getAttribute('data-question');
        sendUserMessage(question);
      });
    });

    // Handle user inputs
    aiSendBtn.addEventListener('click', () => {
      const msg = aiChatInput.value.trim();
      if (msg) sendUserMessage(msg);
    });

    aiChatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const msg = aiChatInput.value.trim();
        if (msg) sendUserMessage(msg);
      }
    });

    function sendUserMessage(message) {
      // Append user bubble
      const userBubble = document.createElement('div');
      userBubble.className = 'chat-bubble user-msg';
      userBubble.innerHTML = `<p>${message}</p>`;
      aiChatBody.appendChild(userBubble);
      
      // Clear input field
      aiChatInput.value = '';
      
      // Scroll to bottom
      aiChatBody.scrollTop = aiChatBody.scrollHeight;
      
      if (typeof window.triggerHaptic === 'function') {
        window.triggerHaptic(15);
      }
      
      // Render typing animation
      const typingLoader = document.createElement('div');
      typingLoader.className = 'ai-typing-loader';
      typingLoader.id = 'ai-typing-loader';
      typingLoader.innerHTML = `
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
      `;
      aiChatBody.appendChild(typingLoader);
      aiChatBody.scrollTop = aiChatBody.scrollHeight;
      
      // Process local semantic reply after 1000ms delay
      setTimeout(() => {
        // Remove typing indicator
        const loader = document.getElementById('ai-typing-loader');
        if (loader) loader.remove();
        
        // Analyze query
        const query = message.toLowerCase();
        let reply = '';
        let shouldScrollToContact = false;
        
        if (query.includes('best') || query.includes('top') || query.includes('favorite') || query.includes('favourite') || query.includes('proudest') || query.includes('number 1')) {
          const list = Array.isArray(window.PORTFOLIO_PROJECTS) ? window.PORTFOLIO_PROJECTS : [];
          const best = list.find(p => p.isBest) || list[0];
          if (best) {
            reply = `👑 Anurag's <strong>Best of All</strong> project so far is <strong>${best.title}</strong> (${best.subtitle})! ${best.description} You can explore it right at the top in <strong>Latest Projects</strong> or under <strong>Featured Projects</strong>.`;
          } else {
            reply = "👑 Anurag's #1 flagship project is the <strong>Solar System Atomic Model</strong> — an interactive 3D physics simulation!";
          }
        } else if (query.includes('skill') || query.includes('stack') || query.includes('tech') || query.includes('language') || query.includes('app') || query.includes('game')) {
          reply = "Anurag works across <strong>Web, App &amp; Game Development</strong>! His stack includes <strong>HTML5, CSS3, JavaScript ES6+, Tailwind CSS, Node.js, REST APIs, Mobile UI/PWAs, Canvas Game Loops &amp; Physics Simulations</strong>.";
        } else if (query.includes('project') || query.includes('work') || query.includes('cbt') || query.includes('solar') || query.includes('sim') || query.includes('latest')) {
          const list = Array.isArray(window.PORTFOLIO_PROJECTS) ? window.PORTFOLIO_PROJECTS : [];
          if (list.length > 0) {
            const lines = list.map((p, i) => `${i + 1}. <strong>${p.title}</strong>${p.isBest ? ' 👑 <em>(Best of All)</em>' : ''} (${p.categoryLabel || p.category}): ${p.subtitle}`).join('<br>');
            reply = `Here are Anurag's latest projects right from his top hub:<br><br>${lines}<br><br>Scroll to the <strong>Latest Projects</strong> strip right below the hero to explore them!`;
          } else {
            reply = "Check the <strong>Latest Projects</strong> section right below the hero to explore Anurag's work!";
          }
        } else if (query.includes('contact') || query.includes('hire') || query.includes('email') || query.includes('message') || query.includes('connect')) {
          reply = "You can contact Anurag Jha via email at <strong>akrajjha@gmail.com</strong> or fill out the contact form below. I am now automatically scrolling you down to the contact section! 🚀";
          shouldScrollToContact = true;
        } else if (query.includes('about') || query.includes('bio') || query.includes('background') || query.includes('who') || query.includes('education') || query.includes('anurag')) {
          reply = "Anurag Jha is a <strong>Web, App &amp; Game Developer</strong> based in Patna, Bihar. He completed his PCM Science 12th from VCPS, Vaishali, and uses this portfolio as his central hub for all web, mobile app, and game builds.";
        } else if (query.includes('achievement') || query.includes('badge') || query.includes('unlock')) {
          reply = "Anurag's portfolio features a gamified achievements system! You can unlock badges by scrolling to the bottom, visiting links, or using the developer terminal console. Try typing <code>help</code> in the console overlay!";
        } else if (query.includes('hello') || query.includes('hi') || query.includes('hey') || query.includes('yo')) {
          reply = "Hello there! 👋 How can I help you today? Feel free to ask about Anurag's skills, projects, or background details.";
        } else if (query.includes('thank') || query.includes('thanks') || query.includes('cool') || query.includes('awesome')) {
          reply = "You're very welcome! Let me know if you have any other questions or if you want to explore his works.";
        } else {
          reply = "I can help with quick info about Anurag's <strong>Skills</strong>, <strong>Projects</strong>, or <strong>Contact</strong> details — just ask, or scroll down to check them out directly!";
        }
        
        // Append AI message bubble
        const aiBubble = document.createElement('div');
        aiBubble.className = 'chat-bubble ai-msg';
        aiBubble.innerHTML = `<p>${reply}</p>`;
        aiChatBody.appendChild(aiBubble);
        
        // Scroll to bottom
        aiChatBody.scrollTop = aiChatBody.scrollHeight;
        
        if (typeof window.triggerHaptic === 'function') {
          window.triggerHaptic(20);
        }
        
        // Handle triggers
        if (shouldScrollToContact) {
          setTimeout(() => {
            const contactSection = document.getElementById('contact');
            if (contactSection) {
              contactSection.scrollIntoView({ behavior: 'smooth' });
              // Also toggle active nav dock state
              const contactDock = document.querySelector('.dock-item[data-section="contact"]');
              if (contactDock) {
                document.querySelectorAll('.dock-item').forEach(item => item.classList.remove('active'));
                contactDock.classList.add('active');
              }
            }
          }, 600);
        }
      }, 1000);
    }
  }

  // ==========================================================================
  // UI Sound Effects
  // ==========================================================================
  
  const soundToggleBtn = document.getElementById('sound-toggle-btn');
  window.soundEnabled = false; // Default is disabled (autoplays protection)
  let audioCtx = null;

  // Setup Web Audio Context lazily on first click
  function initAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  // 1. Synthesize Tap Sound (Glass marble click)
  window.playTapSound = function() {
    if (!window.soundEnabled) return;
    try {
      initAudio();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(950, audioCtx.currentTime); // High pitch tap
      osc.frequency.exponentialRampToValueAtTime(120, audioCtx.currentTime + 0.07);
      
      gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.07);
      
      osc.start(audioCtx.currentTime);
      osc.stop(audioCtx.currentTime + 0.07);
    } catch (e) {
      console.warn("Web Audio API error:", e);
    }
  };

  // 2. Synthesize Whoosh Sound (Panel slide transition)
  window.playWhooshSound = function() {
    if (!window.soundEnabled) return;
    try {
      initAudio();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(120, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(380, audioCtx.currentTime + 0.28);
      
      gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.035, audioCtx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.28);
      
      osc.start(audioCtx.currentTime);
      osc.stop(audioCtx.currentTime + 0.28);
    } catch (e) {
      console.warn("Web Audio API error:", e);
    }
  };

  // 3. Synthesize Key Click Sound (Typewriter keypress)
  window.playKeyClickSound = function() {
    if (!window.soundEnabled) return;
    try {
      initAudio();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.type = 'triangle';
      const randomFreq = 580 + Math.random() * 220; // Slight random pitch for physical keyboard feel
      osc.frequency.setValueAtTime(randomFreq, audioCtx.currentTime);
      
      gain.gain.setValueAtTime(0.012, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.025);
      
      osc.start(audioCtx.currentTime);
      osc.stop(audioCtx.currentTime + 0.025);
    } catch (e) {
      console.warn("Web Audio API error:", e);
    }
  };

  // 4. Synthesize Fanfare Sound (Achievement unlocked chord)
  window.playFanfareSound = function() {
    if (!window.soundEnabled) return;
    try {
      initAudio();
      // Uplifting arpeggiated chord sequence (C5 - E5 - G5 - C6)
      const chord = [523.25, 659.25, 783.99, 1046.50];
      
      chord.forEach((freq, index) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime + index * 0.06);
        
        gain.gain.setValueAtTime(0.001, audioCtx.currentTime + index * 0.06);
        gain.gain.linearRampToValueAtTime(0.025, audioCtx.currentTime + index * 0.06 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + index * 0.06 + 0.35);
        
        osc.start(audioCtx.currentTime + index * 0.06);
        osc.stop(audioCtx.currentTime + index * 0.06 + 0.35);
      });
    } catch (e) {
      console.warn("Web Audio API error:", e);
    }
  };

  if (soundToggleBtn) {
    // Sound Button Click Toggle Handler
    soundToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      window.soundEnabled = !window.soundEnabled;
      
      // Save state
      localStorage.setItem('portfolio_sound', window.soundEnabled ? 'on' : 'off');
      
      // Update toggle icon
      if (window.soundEnabled) {
        soundToggleBtn.innerHTML = '<i data-lucide="volume-2"></i>';
        soundToggleBtn.classList.remove('muted');
        initAudio();
        // Play short tap to confirm audio initialization
        setTimeout(() => window.playTapSound(), 50);
      } else {
        soundToggleBtn.innerHTML = '<i data-lucide="volume-x"></i>';
        soundToggleBtn.classList.add('muted');
      }
      
      if (window.lucide) {
        window.lucide.createIcons();
      }
      
      if (typeof window.triggerHaptic === 'function') {
        window.triggerHaptic(15);
      }
    });

    // Load saved preference
    const savedSound = localStorage.getItem('portfolio_sound');
    if (savedSound === 'on') {
      window.soundEnabled = true;
      soundToggleBtn.innerHTML = '<i data-lucide="volume-2"></i>';
      soundToggleBtn.classList.remove('muted');
      if (window.lucide) {
        window.lucide.createIcons();
      }
    } else {
      window.soundEnabled = false;
      soundToggleBtn.innerHTML = '<i data-lucide="volume-x"></i>';
      soundToggleBtn.classList.add('muted');
    }
  }

  // Global event delegation for UI Tap Sound feedbacks
  document.addEventListener('click', (e) => {
    // Intercept clicks on links, buttons, theme selection dots, prompt chips, tabs etc.
    const clickable = e.target.closest('a, button, .nav-link, .dock-item, .prompt-chip, .filter-btn, .theme-dot, .achievement-badge-card');
    if (clickable && clickable !== soundToggleBtn) {
      window.playTapSound();
    }
  });

  // Global event delegation for UI Keyboard click sounds (mechanic typewriter ticks)
  document.addEventListener('keydown', (e) => {
    const focused = document.activeElement;
    if (focused && (focused.tagName === 'INPUT' || focused.tagName === 'TEXTAREA' || focused.getAttribute('contenteditable') === 'true')) {
      // Avoid sound triggers on command-specific navigation keys
      if (e.key !== 'Shift' && e.key !== 'Control' && e.key !== 'Alt' && e.key !== 'CapsLock') {
        window.playKeyClickSound();
      }
    }
  });

  // Bind Whoosh sweeps to Developer terminal overlay triggers
  const consoleBtn = document.getElementById('terminal-trigger-btn');
  const miniConsoleBtn = document.getElementById('dock-terminal-btn');
  const closeConsoleBtn = document.getElementById('terminal-close-btn');
  const closeConsoleDot = document.getElementById('terminal-close-dot');

  [consoleBtn, miniConsoleBtn].forEach(btn => {
    if (btn) {
      btn.addEventListener('click', () => {
        window.playWhooshSound();
        if (typeof window.showAchievementToast === 'function') {
          window.showAchievementToast('Terminal Hacker', 50, 'terminal');
        }
      });
    }
  });
  [closeConsoleBtn, closeConsoleDot].forEach(btn => {
    if (btn) {
      btn.addEventListener('click', () => {
        window.playWhooshSound();
      });
    }
  });

  // Bind Whoosh sweeps to AI assistant panel triggers
  const chatToggleBtn = document.getElementById('ai-floating-btn');
  const chatCloseBtn = document.getElementById('ai-close-btn');

  [chatToggleBtn, chatCloseBtn].forEach(btn => {
    if (btn) {
      btn.addEventListener('click', () => {
        window.playWhooshSound();
      });
    }
  });

  // --- Glassmorphic PDF Resume Modal Logic ---
  const previewResumeBtn = document.getElementById('preview-resume-btn');
  const resumeModal = document.getElementById('resume-modal');
  const closeResumeModal = document.getElementById('close-resume-modal');

  if (previewResumeBtn && resumeModal) {
    previewResumeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      resumeModal.classList.remove('hidden');
      if (typeof window.playWhooshSound === 'function') {
        window.playWhooshSound();
      }
      if (typeof window.showAchievementToast === 'function') {
        window.showAchievementToast('Resume Recruiter', 50, 'file-text');
      }
    });
  }

  // ==========================================================================
  // DYNAMIC ACHIEVEMENT TOAST NOTIFICATION SYSTEM
  // ==========================================================================
  window.unlockedToastAchievements = new Set();

  window.showAchievementToast = function(title, xp = 50, iconName = 'trophy') {
    if (window.unlockedToastAchievements.has(title)) return;
    window.unlockedToastAchievements.add(title);

    const toastContainer = document.getElementById('achievement-toast-container');
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = 'achievement-toast';
    toast.innerHTML = `
      <div class="toast-icon">
        <i data-lucide="${iconName}"></i>
      </div>
      <div class="toast-details">
        <span class="toast-title">${title}</span>
        <span class="toast-subtitle">🏆 Achievement Unlocked +${xp} XP</span>
      </div>
    `;

    toastContainer.appendChild(toast);
    if (window.lucide) window.lucide.createIcons();

    if (typeof window.playFanfareSound === 'function') {
      window.playFanfareSound();
    }

    setTimeout(() => {
      toast.classList.add('toast-fade-out');
      setTimeout(() => toast.remove(), 400);
    }, 4000);
  };

  // (3D Parallax Tilt is unified in window.initTiltEffect above)

  // ==========================================================================
  // CUSTOM COLOR PICKER & PARTICLE MODE SWITCHER
  // ==========================================================================
  const customColorPicker = document.getElementById('custom-color-picker');
  if (customColorPicker) {
    customColorPicker.addEventListener('input', (e) => {
      const hex = e.target.value;
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      
      const rgbStr = `${r}, ${g}, ${b}`;
      window.activeAccentPrimary = rgbStr;
      document.documentElement.style.setProperty('--accent-primary', hex);
      document.documentElement.style.setProperty('--accent-primary-rgb', rgbStr);
      
      window.showAchievementToast('Cyber Stylist', 50, 'palette');
    });
  }

  const bgModeBtns = document.querySelectorAll('.bg-mode-btn');
  bgModeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-bg-mode');
      bgModeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      window.activeCanvasBgMode = mode;
      
      window.showAchievementToast('Galaxy Traveler', 50, 'sparkles');
    });
  });

  if (closeResumeModal && resumeModal) {
    closeResumeModal.addEventListener('click', () => {
      resumeModal.classList.add('hidden');
      if (typeof window.playWhooshSound === 'function') {
        window.playWhooshSound();
      }
    });
  }

  if (resumeModal) {
    resumeModal.addEventListener('click', (e) => {
      if (e.target === resumeModal) {
        resumeModal.classList.add('hidden');
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !resumeModal.classList.contains('hidden')) {
        resumeModal.classList.add('hidden');
      }
    });
  }

  // --- Skill Filter & Search Combined State ---
  let activeSkillCategory = 'all';
  let activeSkillQuery = '';

  function applySkillFilters(animate = false) {
    const cards = document.querySelectorAll('.skills-grid .skill-card');
    cards.forEach(card => {
      const category = card.getAttribute('data-category');
      const text = card.textContent.toLowerCase();
      const matchesCategory = activeSkillCategory === 'all' || category === activeSkillCategory;
      const matchesQuery = !activeSkillQuery || text.includes(activeSkillQuery);

      if (matchesCategory && matchesQuery) {
        card.style.display = 'flex';
        card.style.flexDirection = 'column';
        card.style.opacity = '1';
        if (animate && typeof gsap !== 'undefined') {
          gsap.fromTo(card,
            { opacity: 0, scale: 0.92, y: 10 },
            { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: 'power2.out' }
          );
        }
      } else {
        card.style.display = 'none';
        card.style.opacity = '0';
      }
    });
  }

  // --- Skill Filter Bar Logic ---
  const skillFilterBtns = document.querySelectorAll('.skill-filter-btn');

  skillFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      activeSkillCategory = btn.getAttribute('data-skill-filter') || 'all';
      
      skillFilterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      applySkillFilters(true);

      if (typeof window.showAchievementToast === 'function') {
        window.showAchievementToast('Skill Explorer', 50, 'layers');
      }
    });
  });

  // Direct Mailto / Gmail Link Handler
  document.querySelectorAll('a[href^="mailto:"]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const mailtoUrl = link.getAttribute('href');
      const emailAddress = mailtoUrl.replace('mailto:', '');
      
      // 1. Trigger native email client app (Gmail app on mobile / default mail app on desktop)
      window.location.href = mailtoUrl;

      // 2. Open Gmail Web Compose tab directly in browser as failsafe
      setTimeout(() => {
        window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(emailAddress)}`, '_blank');
      }, 300);
    });
  });

  // ==========================================================================
  // Inline Project Preview Sandbox
  // ==========================================================================
  
  const sandboxBtns = document.querySelectorAll('.sandbox-play-btn');

  sandboxBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      
      const targetUrl = btn.getAttribute('data-url');
      const mockupScreen = btn.closest('.mockup-screen');
      if (!targetUrl || !mockupScreen) return;

      if (typeof window.playWhooshSound === 'function') {
        window.playWhooshSound();
      }

      // 1. Create Loading Spinner
      const spinner = document.createElement('div');
      spinner.className = 'sandbox-spinner';
      spinner.innerHTML = `
        <div class="spinner-ring"></div>
        <span>Connecting Live Sandbox...</span>
      `;
      mockupScreen.appendChild(spinner);

      // 2. Create Iframe
      const iframe = document.createElement('iframe');
      iframe.className = 'sandbox-iframe';
      iframe.src = targetUrl;
      iframe.title = "Live Project Sandbox";
      iframe.allow = "autoplay; clipboard-write";
      mockupScreen.appendChild(iframe);

      // 3. Create Close Button
      const closeBtn = document.createElement('button');
      closeBtn.className = 'sandbox-close-btn';
      closeBtn.innerHTML = '<i data-lucide="x"></i>';
      closeBtn.setAttribute('aria-label', 'Exit Sandbox Demo');
      mockupScreen.appendChild(closeBtn);

      // Render Lucide close icon
      if (window.lucide) {
        window.lucide.createIcons();
      }

      // Hide static mockup image when iframe is loaded
      iframe.onload = () => {
        // Fade out spinner
        gsap.to(spinner, {
          opacity: 0,
          duration: 0.3,
          onComplete: () => spinner.remove()
        });
        
        // Hide static preview image
        const img = mockupScreen.querySelector('.mockup-img');
        if (img) img.style.opacity = '0';
        
        // Hide sandbox initial play overlay
        const overlay = mockupScreen.querySelector('.sandbox-overlay');
        if (overlay) overlay.style.display = 'none';
      };

      // Handle Sandbox Close
      closeBtn.addEventListener('click', (closeEvent) => {
        closeEvent.stopPropagation();
        
        if (typeof window.playWhooshSound === 'function') {
          window.playWhooshSound();
        }

        // Fade out and remove elements
        gsap.to([iframe, closeBtn], {
          opacity: 0,
          duration: 0.3,
          onComplete: () => {
            iframe.remove();
            closeBtn.remove();
            
            // Show static preview image back
            const img = mockupScreen.querySelector('.mockup-img');
            if (img) img.style.opacity = '1';
            
            // Restore play overlay
            const overlay = mockupScreen.querySelector('.sandbox-overlay');
            if (overlay) overlay.style.display = 'flex';
          }
        });
      });
    });
  });

  // ==========================================================================
  // Mobile Interactions
  // ==========================================================================

  // ---- 1. Touch Ripple Effect ----
  // Add ripple on tap for cards and buttons on mobile
  function createRipple(event, element) {
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = (event.touches ? event.touches[0].clientX : event.clientX) - rect.left - size / 2;
    const y = (event.touches ? event.touches[0].clientY : event.clientY) - rect.top - size / 2;

    const ripple = document.createElement('span');
    ripple.classList.add('touch-ripple');
    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;

    element.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  }

  const rippleTargets = document.querySelectorAll(
    '.skill-card, .service-card, .about-card, .contact-card, .btn, .dock-item, .project-featured-card'
  );

  rippleTargets.forEach(el => {
    el.classList.add('ripple-host');
    el.addEventListener('touchstart', (e) => createRipple(e, el), { passive: true });
  });

  // ---- 2. Haptic Vibration Feedback ----
  function triggerHapticFeedback(pattern = [30]) {
    if (navigator.vibrate) {
      navigator.vibrate(pattern);
    }
  }

  // Apply haptic on dock item taps
  document.querySelectorAll('.dock-item').forEach(item => {
    item.addEventListener('touchstart', () => triggerHapticFeedback([20]), { passive: true });
  });

  // Apply haptic + pulse on card taps
  document.querySelectorAll('.skill-card, .service-card, .about-card').forEach(card => {
    card.addEventListener('touchstart', () => {
      triggerHapticFeedback([15]);
      card.classList.add('tap-pulse-anim');
      card.addEventListener('animationend', () => card.classList.remove('tap-pulse-anim'), { once: true });
    }, { passive: true });
  });

  // ---- 3. Web Share API - Mobile Share Button ----
  const dockShareBtn = document.getElementById('dock-share-btn');
  if (dockShareBtn) {
    // Create share feedback badge
    const shareBadge = document.createElement('div');
    shareBadge.className = 'share-copied-badge';
    shareBadge.textContent = '✓ Link Copied!';
    document.body.appendChild(shareBadge);

    dockShareBtn.addEventListener('click', async () => {
      triggerHapticFeedback([20, 30, 20]);
      dockShareBtn.classList.add('sharing');

      const shareData = {
        title: 'Anurag Jha – Full Stack Web Developer Portfolio',
        text: 'Check out Anurag Jha\'s portfolio — Full Stack Web Developer from Patna, India! 🚀',
        url: 'https://itzz-anurag.netlify.app/'
      };

      try {
        if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
          // Native share sheet (mobile)
          await navigator.share(shareData);
        } else {
          // Fallback: copy to clipboard
          await navigator.clipboard.writeText(shareData.url);
          shareBadge.textContent = '✓ Link Copied!';
          shareBadge.classList.add('visible');
          setTimeout(() => shareBadge.classList.remove('visible'), 2500);
        }
      } catch (err) {
        // User cancelled share or error - silently ignore
      }

      setTimeout(() => dockShareBtn.classList.remove('sharing'), 600);
    });
  }

  // ---- 4. Swipe-to-Close Mobile Drawer ----
  const mobileDrawerEl = document.querySelector('.mobile-drawer');
  const menuToggleEl = document.querySelector('.mobile-menu-toggle');

  if (mobileDrawerEl && window.innerWidth <= 900) {
    let touchStartX = 0;
    let touchStartY = 0;

    mobileDrawerEl.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    mobileDrawerEl.addEventListener('touchend', (e) => {
      const deltaX = e.changedTouches[0].clientX - touchStartX;
      const deltaY = e.changedTouches[0].clientY - touchStartY;

      // Swipe right to close (horizontal swipe > 60px, more horizontal than vertical)
      if (deltaX > 60 && Math.abs(deltaX) > Math.abs(deltaY)) {
        if (mobileDrawerEl.classList.contains('open')) {
          mobileDrawerEl.classList.remove('open');
          if (menuToggleEl) menuToggleEl.classList.remove('active');
          document.body.style.overflow = '';
          triggerHapticFeedback([20]);
        }
      }
    }, { passive: true });
  }

  // ---- 5. Mobile Dock Active Section Tracking via IntersectionObserver ----
  const dockItems = document.querySelectorAll('.mobile-nav-dock .dock-item[data-section]');

  if (dockItems.length > 0 && 'IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.4) {
          const id = entry.target.getAttribute('id');
          dockItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('data-section') === id) {
              item.classList.add('active');
            }
          });
        }
      });
    }, { threshold: 0.4 });

    document.querySelectorAll('section[id]').forEach(section => {
      sectionObserver.observe(section);
    });
  }

  // ---- 6. Prevent Double-Tap Zoom on Buttons (iOS Safari fix) ----
  document.querySelectorAll('.btn, .dock-item, .skill-card, .service-card').forEach(el => {
    let lastTap = 0;
    el.addEventListener('touchend', (e) => {
      const now = Date.now();
      if (now - lastTap < 300) {
        e.preventDefault();
      }
      lastTap = now;
    });
  });

  // ==========================================================================
  // UI Enhancements (Theme, Typewriter, Nav, Reading Ring)
  // ==========================================================================

  // ---- 1. DARK / LIGHT MODE TOGGLE ----
  const darkLightBtn = document.getElementById('dark-light-btn');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  // Restore saved preference
  const savedThemeMode = localStorage.getItem('portfolio_theme_mode');
  if (savedThemeMode === 'light') {
    document.body.classList.add('light-mode');
  }
  
  function updateDarkLightIcon() {
    const isLight = document.body.classList.contains('light-mode');
    if (darkLightBtn) {
      darkLightBtn.innerHTML = isLight
        ? '<i data-lucide="moon"></i>'
        : '<i data-lucide="sun"></i>';
      darkLightBtn.setAttribute('title', isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode');
      lucide.createIcons();
    }
  }

  if (darkLightBtn) {
    updateDarkLightIcon();
    darkLightBtn.addEventListener('click', () => {
      document.body.classList.toggle('light-mode');
      const isLight = document.body.classList.contains('light-mode');
      localStorage.setItem('portfolio_theme_mode', isLight ? 'light' : 'dark');
      updateDarkLightIcon();
      // Redraw radar chart if active
      if (typeof window.redrawSkillRadar === 'function') {
        window.redrawSkillRadar();
      }
      // Haptic feedback
      if (navigator.vibrate) navigator.vibrate([20, 10, 30]);
    });
  }

  // ---- 2. TYPEWRITER HERO SUBTITLE ----
  const typewriterEl = document.getElementById('typewriter-text');
  if (typewriterEl) {
    const words = ['Web, App & Game Developer', 'Full Stack Web Developer', 'Mobile App Developer', 'Game Developer', 'Interactive UI Creator'];
    let wordIdx = 0;
    let charIdx = words[0].length; // Start after the first word is already shown
    let isDeleting = false;
    let typeDelay = 120;

    function typeLoop() {
      const currentWord = words[wordIdx];
      
      if (isDeleting) {
        charIdx--;
        typewriterEl.textContent = currentWord.substring(0, charIdx);
        typeDelay = 60;
      } else {
        charIdx++;
        typewriterEl.textContent = currentWord.substring(0, charIdx);
        typeDelay = 120;
      }

      if (!isDeleting && charIdx === currentWord.length) {
        // Pause at end of word
        typeDelay = 1800;
        isDeleting = true;
      } else if (isDeleting && charIdx === 0) {
        isDeleting = false;
        wordIdx = (wordIdx + 1) % words.length;
        typeDelay = 400;
      }

      setTimeout(typeLoop, typeDelay);
    }

    // Start typewriter after 3 seconds (hero animation plays first)
    setTimeout(typeLoop, 3000);
  }

  // ---- 3. FLOATING SECTION NAVIGATOR ----
  const secNavDots = document.querySelectorAll('.sec-nav-dot');
  
  if (secNavDots.length > 0 && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.3) {
          const id = entry.target.getAttribute('id');
          secNavDots.forEach(dot => {
            dot.classList.remove('active');
            if (dot.getAttribute('href') === `#${id}`) {
              dot.classList.add('active');
            }
          });
        }
      });
    }, { threshold: 0.3 });

    document.querySelectorAll('section[id]').forEach(s => navObserver.observe(s));
  }

  // ---- 4. CIRCULAR READING PROGRESS RING ----
  const readingRing = document.getElementById('reading-ring');
  const ringFill = document.getElementById('ring-fill');
  const ringPct = document.getElementById('ring-pct');
  const CIRCUMFERENCE = 113.1; // 2 * π * 18

  if (readingRing && ringFill && ringPct) {
    let ringTicking = false;
    window.addEventListener('scroll', () => {
      if (ringTicking) return;
      ringTicking = true;
      requestAnimationFrame(() => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.round((scrollTop / docHeight) * 100) : 0;

        readingRing.classList.toggle('visible', scrollTop > 50);

        const offset = CIRCUMFERENCE - (pct / 100) * CIRCUMFERENCE;
        ringFill.style.strokeDashoffset = offset;
        ringPct.textContent = `${pct}%`;
        ringTicking = false;
      });
    }, { passive: true });

    // Click ring to scroll to top
    readingRing.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    readingRing.style.cursor = 'pointer';
  }

  // ---- 5. SKILL PROGRESS BAR SCROLL ANIMATION ----
  const skillProgressFills = document.querySelectorAll('.skill-progress-fill');
  
  // Set initial state to 0 width
  skillProgressFills.forEach(fill => {
    const targetWidth = fill.style.width || fill.getAttribute('data-target') || '80%';
    fill.setAttribute('data-target', targetWidth);
    fill.classList.add('not-animated');
  });

  if (skillProgressFills.length > 0 && 'IntersectionObserver' in window) {
    const progressObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const fill = entry.target;
          const target = fill.getAttribute('data-target');
          fill.classList.remove('not-animated');
          // Slight delay for stagger effect
          setTimeout(() => {
            fill.style.width = target;
          }, 100);
          progressObserver.unobserve(fill);
        }
      });
    }, { threshold: 0.5, rootMargin: '0px 0px -60px 0px' });

    skillProgressFills.forEach(fill => progressObserver.observe(fill));
  } else {
    // Fallback for no IntersectionObserver support
    skillProgressFills.forEach(fill => {
      fill.classList.remove('not-animated');
      fill.style.width = fill.getAttribute('data-target');
    });
  }

  // ---- 6. BUTTON CLICK SPARKLE EFFECT ----
  const sparkleColors = ['#7C3AED', '#06B6D4', '#EC4899', '#F59E0B', '#10B981'];

  function spawnSparkles(x, y) {
    const count = 7;
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('div');
      dot.className = 'sparkle-dot';
      
      const angle = (i / count) * 360;
      const dist = 30 + Math.random() * 30;
      const sx = Math.cos((angle * Math.PI) / 180) * dist;
      const sy = Math.sin((angle * Math.PI) / 180) * dist;
      
      dot.style.left = `${x - 3}px`;
      dot.style.top = `${y - 3}px`;
      dot.style.setProperty('--sx', `${sx}px`);
      dot.style.setProperty('--sy', `${sy}px`);
      dot.style.background = sparkleColors[Math.floor(Math.random() * sparkleColors.length)];
      dot.style.animationDelay = `${Math.random() * 0.1}s`;
      
      document.body.appendChild(dot);
      dot.addEventListener('animationend', () => dot.remove());
    }
  }

  document.querySelectorAll('.btn-primary, .btn-secondary, .dock-item').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX || (rect.left + rect.width / 2);
      const y = e.clientY || (rect.top + rect.height / 2);
      spawnSparkles(x, y);
    });
  });


  // ==========================================================================
  // Stats Counter
  // ==========================================================================
  const statsRow = document.getElementById('stats-counter-row');
  if (statsRow) {
    const statNumbers = statsRow.querySelectorAll('.stat-number');
    let statsAnimated = false;
    
    const statsObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !statsAnimated) {
          statsAnimated = true;
          statNumbers.forEach(num => {
            const target = parseInt(num.getAttribute('data-target'));
            const duration = 2000;
            const startTime = performance.now();
            
            function updateCount(currentTime) {
              const elapsed = currentTime - startTime;
              const progress = Math.min(elapsed / duration, 1);
              const eased = 1 - Math.pow(1 - progress, 3);
              const current = Math.floor(eased * target);
              num.textContent = current.toLocaleString();
              if (progress < 1) {
                requestAnimationFrame(updateCount);
              } else {
                num.textContent = target.toLocaleString();
              }
            }
            requestAnimationFrame(updateCount);
          });
        }
      });
    }, { threshold: 0.3 });
    
    statsObserver.observe(statsRow);
  }

  // ==========================================================================
  // Carousel handler (only runs if testimonial cards exist)
  // ==========================================================================
  const testimonialCards = document.querySelectorAll('.testimonial-card');
  const testimonialDots = document.querySelectorAll('.t-dot');
  let currentTestimonial = 0;
  let testimonialInterval;

  function showTestimonial(index) {
    testimonialCards.forEach((card, i) => {
      card.classList.remove('active');
      card.style.transform = i > index ? 'translateX(60px)' : 'translateX(-60px)';
    });
    testimonialDots.forEach(d => d.classList.remove('active'));
    
    if (testimonialCards[index]) {
      testimonialCards[index].classList.add('active');
      testimonialCards[index].style.transform = 'translateX(0)';
    }
    if (testimonialDots[index]) {
      testimonialDots[index].classList.add('active');
    }
    currentTestimonial = index;
  }

  if (testimonialCards.length > 0) {
    testimonialDots.forEach(dot => {
      dot.addEventListener('click', () => {
        const idx = parseInt(dot.getAttribute('data-index'));
        showTestimonial(idx);
        clearInterval(testimonialInterval);
        testimonialInterval = setInterval(() => {
          showTestimonial((currentTestimonial + 1) % testimonialCards.length);
        }, 5000);
      });
    });
    
    testimonialInterval = setInterval(() => {
      showTestimonial((currentTestimonial + 1) % testimonialCards.length);
    }, 5000);
    
    // Add testimonials to GSAP scroll animations (play once + clearProps)
    if (!prefersReducedMotion) {
      gsap.fromTo('.testimonial-card.active',
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'power3.out',
          clearProps: 'opacity,transform',
          scrollTrigger: {
            trigger: '#testimonials',
            start: 'top 92%',
            once: true
          }
        }
      );
    }
  }

  // ==========================================================================
  // Section Title Reveal
  // ==========================================================================
  const revealTitles = document.querySelectorAll('.section-title-large');
  if (!prefersReducedMotion && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    revealTitles.forEach(title => {
      const text = title.textContent;
      const words = text.trim().split(/\s+/);
      title.innerHTML = words.map(word => 
        `<span class="word-reveal"><span class="word-reveal-inner">${word}</span></span>`
      ).join(' ');
      
      const wordInners = title.querySelectorAll('.word-reveal-inner');
      gsap.fromTo(wordInners,
        { y: '60%', opacity: 0 },
        {
          y: '0%',
          opacity: 1,
          duration: 0.5,
          ease: 'power3.out',
          stagger: 0.05,
          clearProps: 'opacity,transform',
          scrollTrigger: {
            trigger: title,
            start: 'top 94%',
            once: true
          }
        }
      );
    });
  }

  // ==========================================================================
  // Skill Radar Chart
  // ==========================================================================
  const radarCanvas = document.getElementById('skill-radar-canvas');
  if (radarCanvas) {
    const ctx = radarCanvas.getContext('2d');
    const skills = [
      { label: 'HTML/CSS', value: 0.95 },
      { label: 'JavaScript', value: 0.90 },
      { label: 'Node.js', value: 0.82 },
      { label: 'REST API', value: 0.85 },
      { label: 'UI/UX', value: 0.85 },
      { label: 'Git', value: 0.88 }
    ];
    
    function drawRadar(animProgress) {
      const dpr = window.devicePixelRatio || 1;
      const rect = radarCanvas.getBoundingClientRect();
      radarCanvas.width = rect.width * dpr;
      radarCanvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
      
      const w = rect.width;
      const h = rect.height;
      const cx = w / 2;
      const cy = h / 2;
      const maxR = Math.min(cx, cy) * 0.72;
      const n = skills.length;
      const angleStep = (Math.PI * 2) / n;
      
      ctx.clearRect(0, 0, w, h);
      
      const isLight = document.body.classList.contains('light-mode');
      
      // Draw grid rings
      for (let lvl = 1; lvl <= 5; lvl++) {
        const r = (maxR / 5) * lvl;
        ctx.beginPath();
        for (let i = 0; i <= n; i++) {
          const angle = (i % n) * angleStep - Math.PI / 2;
          const x = cx + Math.cos(angle) * r;
          const y = cy + Math.sin(angle) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = isLight ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      
      // Draw axis lines and labels
      const accentRgb = window.activeAccentPrimary || '124, 58, 237';
      const secondaryRgb = window.activeAccentSecondary || '6, 182, 212';
      
      for (let i = 0; i < n; i++) {
        const angle = i * angleStep - Math.PI / 2;
        const x = cx + Math.cos(angle) * maxR;
        const y = cy + Math.sin(angle) * maxR;
        
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(x, y);
        ctx.strokeStyle = isLight ? 'rgba(0, 0, 0, 0.06)' : 'rgba(255, 255, 255, 0.06)';
        ctx.lineWidth = 1;
        ctx.stroke();
        
        // Labels
        const labelR = maxR + 22;
        const lx = cx + Math.cos(angle) * labelR;
        const ly = cy + Math.sin(angle) * labelR;
        ctx.font = '600 12px Sora, sans-serif';
        ctx.fillStyle = isLight ? 'rgba(15, 23, 42, 0.75)' : 'rgba(255, 255, 255, 0.6)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(skills[i].label, lx, ly);
      }
      
      // Draw skill polygon (animated)
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const idx = i % n;
        const angle = idx * angleStep - Math.PI / 2;
        const r = maxR * skills[idx].value * animProgress;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = `rgba(${accentRgb}, 0.2)`;
      ctx.fill();
      ctx.strokeStyle = `rgba(${accentRgb}, 0.8)`;
      ctx.lineWidth = 2;
      ctx.stroke();
      
      // Draw dots on vertices
      for (let i = 0; i < n; i++) {
        const angle = i * angleStep - Math.PI / 2;
        const r = maxR * skills[i].value * animProgress;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = `rgb(${secondaryRgb})`;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
    
    // Animate radar on scroll
    let radarAnimated = false;
    const radarObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !radarAnimated) {
          radarAnimated = true;
          const startTime = performance.now();
          function animateRadar(time) {
            const elapsed = time - startTime;
            const progress = Math.min(elapsed / 1200, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            drawRadar(eased);
            if (progress < 1) requestAnimationFrame(animateRadar);
          }
          requestAnimationFrame(animateRadar);
        }
      });
    }, { threshold: 0.3 });
    
    radarObserver.observe(radarCanvas);
    
    // Redraw on resize and theme toggle
    window.redrawSkillRadar = () => {
      if (radarAnimated) drawRadar(1);
    };

    window.addEventListener('resize', () => {
      if (radarAnimated) drawRadar(1);
    });
  }

  // ==========================================================================
  // Achievement Confetti Burst
  // ==========================================================================
  window.launchConfetti = function() {
    const colors = ['#7C3AED', '#06B6D4', '#F59E0B', '#10B981', '#EC4899', '#6366F1'];
    const shapes = ['square', 'circle'];
    
    for (let i = 0; i < 50; i++) {
      const particle = document.createElement('div');
      particle.classList.add('confetti-particle', shapes[Math.floor(Math.random() * shapes.length)]);
      
      const size = Math.random() * 8 + 4;
      particle.style.width = size + 'px';
      particle.style.height = size + 'px';
      particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      particle.style.left = (Math.random() * 100) + 'vw';
      particle.style.top = '-10px';
      particle.style.animationDuration = (Math.random() * 2 + 1.5) + 's';
      particle.style.animationDelay = (Math.random() * 0.5) + 's';
      
      document.body.appendChild(particle);
      
      setTimeout(() => {
        particle.remove();
      }, 4000);
    }
  };
  
  // Hook confetti into achievement system
  const originalUnlockAchievement = window.unlockAchievement || null;
  if (typeof unlockAchievement === 'function') {
    const _origUnlock = unlockAchievement;
    // We need to override carefully — the function is defined in the same scope
    // Instead, we patch the toast creation to also fire confetti
    const toastContainer = document.getElementById('achievement-toast-container');
    if (toastContainer) {
      const toastObserverMut = new MutationObserver((mutations) => {
        mutations.forEach(mutation => {
          if (mutation.addedNodes.length > 0) {
            window.launchConfetti();
          }
        });
      });
      toastObserverMut.observe(toastContainer, { childList: true });
    }
  }

  // ==========================================================================
  // Mobile Hire Me Button
  // ==========================================================================
  const hireFab = document.getElementById('mobile-hire-fab');
  if (hireFab) {
    let fabTicking = false;
    window.addEventListener('scroll', () => {
      if (window.innerWidth > 768 || fabTicking) return;
      fabTicking = true;
      requestAnimationFrame(() => {
        hireFab.classList.toggle('fab-hidden', window.scrollY <= 500);
        fabTicking = false;
      });
    }, { passive: true });
    // Start hidden
    hireFab.classList.add('fab-hidden');
  }

  // ==========================================================================
  // Before / After Comparison Slider
  // ==========================================================================
  document.querySelectorAll('.before-after-slider').forEach(slider => {
    const handle = slider.querySelector('.ba-handle');
    const before = slider.querySelector('.ba-before');
    let isDragging = false;
    
    function updateSlider(x) {
      const rect = slider.getBoundingClientRect();
      let pos = ((x - rect.left) / rect.width) * 100;
      pos = Math.max(5, Math.min(95, pos));
      before.style.clipPath = `inset(0 ${100 - pos}% 0 0)`;
      handle.style.left = pos + '%';
    }
    
    slider.addEventListener('mousedown', (e) => {
      isDragging = true;
      updateSlider(e.clientX);
    });
    window.addEventListener('mousemove', (e) => {
      if (isDragging) updateSlider(e.clientX);
    });
    window.addEventListener('mouseup', () => isDragging = false);
    
    slider.addEventListener('touchstart', (e) => {
      isDragging = true;
      updateSlider(e.touches[0].clientX);
    }, { passive: true });
    slider.addEventListener('touchmove', (e) => {
      if (isDragging) updateSlider(e.touches[0].clientX);
    }, { passive: true });
    slider.addEventListener('touchend', () => isDragging = false);
  });

  // ==========================================================================
  // MOBILE ENHANCEMENTS: iOS SPRING DOCK TAP & TESTIMONIAL TOUCH SWIPE
  // ==========================================================================
  const springDockElements = document.querySelectorAll('.dock-item');
  springDockElements.forEach(item => {
    item.addEventListener('click', () => {
      item.classList.remove('dock-tap-anim');
      void item.offsetWidth; // Trigger reflow for animation restart
      item.classList.add('dock-tap-anim');
      
      // Gentle haptic feedback on mobile if supported
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        try { navigator.vibrate(14); } catch (e) {}
      }
      
      setTimeout(() => {
        item.classList.remove('dock-tap-anim');
      }, 450);
    });
  });

  // Touch swipe gesture for testimonials carousel
  const tCarousel = document.getElementById('testimonials-carousel');
  if (tCarousel && typeof testimonialCards !== 'undefined' && testimonialCards.length > 0) {
    let touchStartX = 0;
    let touchStartY = 0;
    let isSwiping = false;

    tCarousel.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      isSwiping = true;
    }, { passive: true });

    tCarousel.addEventListener('touchend', (e) => {
      if (!isSwiping) return;
      isSwiping = false;
      const touchEndX = e.changedTouches[0].clientX;
      const touchEndY = e.changedTouches[0].clientY;
      const deltaX = touchEndX - touchStartX;
      const deltaY = touchEndY - touchStartY;

      // Only trigger if horizontal swipe is prominent
      if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
        if (deltaX < 0) {
          // Swipe Left -> Next
          showTestimonial((currentTestimonial + 1) % testimonialCards.length);
        } else {
          // Swipe Right -> Prev
          showTestimonial((currentTestimonial - 1 + testimonialCards.length) % testimonialCards.length);
        }
        
        // Reset auto-rotate timer
        if (typeof testimonialInterval !== 'undefined') {
          clearInterval(testimonialInterval);
          testimonialInterval = setInterval(() => {
            showTestimonial((currentTestimonial + 1) % testimonialCards.length);
          }, 5000);
        }
      }
    }, { passive: true });
  }



  // ==========================================================================
  // Card Spotlight Hover Glow
  // ==========================================================================
  const spotlightTargets = document.querySelectorAll(
    '.project-featured-card, .skill-card, .stat-item, .testimonial-card, .about-card, .service-card, .certification-badge-card, .interactive-code-box'
  );

  if (isFinePointer && !prefersReducedMotion) {
    spotlightTargets.forEach(card => {
      card.classList.add('spotlight-card');
      
      function updateSpotlight(e) {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--spotlight-x', `${x}px`);
        card.style.setProperty('--spotlight-y', `${y}px`);
      }

      card.addEventListener('mousemove', updateSpotlight, { passive: true });
    });
  }

  // ==========================================================================
  // Code Snippet Tabs & Copy
  // ==========================================================================
  const codeTabBtns = document.querySelectorAll('.code-tab-btn');
  const codeContents = document.querySelectorAll('.code-content');
  const codeCopyBtn = document.getElementById('code-copy-btn');

  if (codeTabBtns.length > 0) {
    codeTabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab');
        codeTabBtns.forEach(b => b.classList.remove('active'));
        codeContents.forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        const activeContent = document.getElementById(`code-tab-${tab}`);
        if (activeContent) activeContent.classList.add('active');
      });
    });
  }

  if (codeCopyBtn) {
    codeCopyBtn.addEventListener('click', () => {
      const activePre = document.querySelector('.code-content.active');
      if (activePre) {
        navigator.clipboard.writeText(activePre.innerText).then(() => {
          codeCopyBtn.innerHTML = '<i data-lucide="check"></i> <span>Copied!</span>';
          if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();
          setTimeout(() => {
            codeCopyBtn.innerHTML = '<i data-lucide="copy"></i> <span>Copy</span>';
            if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();
          }, 2000);
        }).catch(() => {});
      }
    });
  }



  // ==========================================================================
  // FAQ Accordion
  // ==========================================================================
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    if (questionBtn) {
      questionBtn.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        // Close other items
        faqItems.forEach(otherItem => {
          if (otherItem !== item) {
            otherItem.classList.remove('active');
            const otherBtn = otherItem.querySelector('.faq-question');
            if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          }
        });
        
        item.classList.toggle('active');
        questionBtn.setAttribute('aria-expanded', !isActive);
        
        if (typeof window.triggerHaptic === 'function') {
          window.triggerHaptic(15);
        }
      });
    }
  });



  // ==========================================================================
  // SKILLS INSTANT SEARCH & LAYOUT SWITCHER
  // ==========================================================================
  const skillsSearchInput = document.getElementById('skills-search-input');
  const skillCardsList = document.querySelectorAll('.skills-grid .skill-card');
  const skillsGridContainer = document.querySelector('.skills-grid');
  const skillsGridBtn = document.getElementById('skills-layout-grid-btn');
  const skillsListBtn = document.getElementById('skills-layout-list-btn');

  if (skillsSearchInput && skillCardsList.length > 0) {
    skillsSearchInput.addEventListener('input', (e) => {
      activeSkillQuery = e.target.value.toLowerCase().trim();
      applySkillFilters(false);
    });
  }

  if (skillsGridBtn && skillsListBtn && skillsGridContainer) {
    skillsGridBtn.addEventListener('click', () => {
      skillsGridBtn.classList.add('active');
      skillsListBtn.classList.remove('active');
      skillsGridContainer.classList.remove('list-view');
      if (typeof window.triggerHaptic === 'function') window.triggerHaptic(10);
    });

    skillsListBtn.addEventListener('click', () => {
      skillsListBtn.classList.add('active');
      skillsGridBtn.classList.remove('active');
      skillsGridContainer.classList.add('list-view');
      if (typeof window.triggerHaptic === 'function') window.triggerHaptic(10);
    });
  }

  // Reinitialize Lucide icons for newly added elements
  if (typeof lucide !== 'undefined' && lucide.createIcons) {
    lucide.createIcons();
  }

});

