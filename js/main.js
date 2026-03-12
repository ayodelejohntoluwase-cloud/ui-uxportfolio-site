/* ============================================
   JOHN TOLUWASE AYODELE — Portfolio JavaScript
   WCAG 2.2 AA | Accessible Interactions
   ============================================ */

(function() {
  'use strict';

  // --- Theme Management ---
  const ThemeManager = {
    init() {
      const saved = localStorage.getItem('jta-theme');
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const theme = saved || (prefersDark ? 'dark' : 'dark'); // Default dark
      this.set(theme, false);
      
      // Listen for system preference changes
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem('jta-theme')) {
          this.set(e.matches ? 'dark' : 'light', false);
        }
      });
    },
    set(theme, save = true) {
      document.documentElement.setAttribute('data-theme', theme);
      if (save) localStorage.setItem('jta-theme', theme);
      
      const icon = document.querySelector('.theme-toggle i');
      const btn = document.querySelector('.theme-toggle');
      if (icon) {
        icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
      }
      if (btn) {
        btn.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
      }
    },
    toggle() {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      this.set(current === 'dark' ? 'light' : 'dark');
    }
  };

  // --- Mobile Navigation ---
  const MobileNav = {
    init() {
      const toggle = document.querySelector('.nav-toggle');
      const nav = document.querySelector('.nav');
      if (!toggle || !nav) return;

      toggle.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('open');
        toggle.setAttribute('aria-expanded', isOpen);
        toggle.innerHTML = isOpen 
          ? '<i class="fas fa-times"></i>' 
          : '<i class="fas fa-bars"></i>';
        
        // Trap focus when open
        if (isOpen) {
          document.body.style.overflow = 'hidden';
        } else {
          document.body.style.overflow = '';
        }
      });

      // Close on nav link click
      nav.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
          nav.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
          toggle.innerHTML = '<i class="fas fa-bars"></i>';
          document.body.style.overflow = '';
        });
      });

      // Close on Escape
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && nav.classList.contains('open')) {
          nav.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
          toggle.innerHTML = '<i class="fas fa-bars"></i>';
          document.body.style.overflow = '';
          toggle.focus();
        }
      });
    }
  };

  // --- Scroll Reveal Animations ---
  const ScrollReveal = {
    init() {
      const elements = document.querySelectorAll('.reveal');
      if (!elements.length) return;

      // Respect reduced motion preference
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        elements.forEach(el => el.classList.add('visible'));
        return;
      }

      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
          if (entry.isIntersecting) {
            // Stagger animation for siblings
            const delay = entry.target.dataset.delay || 0;
            setTimeout(() => {
              entry.target.classList.add('visible');
            }, delay);
            observer.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      });

      elements.forEach(el => observer.observe(el));
    }
  };

  // --- Active Navigation Highlighting ---
  const ActiveNav = {
    init() {
      const sections = document.querySelectorAll('section[id]');
      const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
      if (!sections.length || !navLinks.length) return;

      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach(link => {
              link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      }, {
        threshold: 0.3,
        rootMargin: '-80px 0px -50% 0px'
      });

      sections.forEach(section => observer.observe(section));
    }
  };

  // --- Header Scroll Effect ---
  const HeaderScroll = {
    init() {
      const header = document.querySelector('.header');
      if (!header) return;

      let lastScroll = 0;
      let ticking = false;

      window.addEventListener('scroll', () => {
        if (!ticking) {
          requestAnimationFrame(() => {
            const currentScroll = window.scrollY;
            
            if (currentScroll > 100) {
              header.style.boxShadow = '0 4px 30px rgba(0,0,0,0.3)';
            } else {
              header.style.boxShadow = 'none';
            }
            
            lastScroll = currentScroll;
            ticking = false;
          });
          ticking = true;
        }
      }, { passive: true });
    }
  };

  // --- Smooth Scroll with Offset ---
  const SmoothScroll = {
    init() {
      document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
          const targetId = this.getAttribute('href');
          if (targetId === '#') return;
          
          const target = document.querySelector(targetId);
          if (!target) return;
          
          e.preventDefault();
          
          const headerHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 72;
          const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight - 20;
          
          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });

          // Update focus for accessibility
          target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
          
          // Update URL without scrolling
          history.pushState(null, '', targetId);
        });
      });
    }
  };

  // --- Counter Animation ---
  const CounterAnimation = {
    init() {
      const counters = document.querySelectorAll('[data-count]');
      if (!counters.length) return;

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        counters.forEach(counter => {
          counter.textContent = counter.dataset.count;
        });
        return;
      }

      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            this.animate(entry.target);
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });

      counters.forEach(counter => observer.observe(counter));
    },
    animate(element) {
      const target = element.dataset.count;
      const suffix = target.replace(/[\d.]/g, '');
      const value = parseFloat(target);
      const duration = 2000;
      const start = performance.now();

      const step = (timestamp) => {
        const progress = Math.min((timestamp - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // Ease out cubic
        const current = Math.round(eased * value);
        
        element.textContent = current.toLocaleString() + suffix;
        
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          element.textContent = target;
        }
      };
      
      requestAnimationFrame(step);
    }
  };

  // --- Keyboard Navigation Enhancement ---
  const KeyboardNav = {
    init() {
      // Tab indicator
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
          document.body.classList.add('keyboard-user');
        }
      });
      document.addEventListener('mousedown', () => {
        document.body.classList.remove('keyboard-user');
      });

      // Arrow key navigation for card grids
      document.querySelectorAll('.expertise-grid, .skills-grid, .projects-grid').forEach(grid => {
        const cards = grid.querySelectorAll('[tabindex="0"]');
        cards.forEach((card, i) => {
          card.addEventListener('keydown', (e) => {
            let target;
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
              target = cards[i + 1] || cards[0];
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
              target = cards[i - 1] || cards[cards.length - 1];
            }
            if (target) {
              e.preventDefault();
              target.focus();
            }
          });
        });
      });
    }
  };

  // --- Contact Form ---
  const ContactForm = {
    init() {
      const form = document.querySelector('#contact-form');
      if (!form) return;

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const btn = form.querySelector('.btn-primary');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        btn.disabled = true;

        // Simulate send (replace with actual endpoint)
        setTimeout(() => {
          btn.innerHTML = '<i class="fas fa-check"></i> Message Sent!';
          btn.style.background = 'linear-gradient(135deg, #10B981, #059669)';
          
          // Show success message
          const msg = document.createElement('div');
          msg.className = 'form-success';
          msg.setAttribute('role', 'status');
          msg.setAttribute('aria-live', 'polite');
          msg.innerHTML = '<i class="fas fa-check-circle"></i> Thank you for reaching out! I\'ll respond within 24 hours.';
          msg.style.cssText = `
            padding: 16px; margin-top: 16px; border-radius: 12px;
            background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3);
            color: #10B981; font-weight: 500; text-align: center;
          `;
          form.appendChild(msg);

          setTimeout(() => {
            form.reset();
            btn.innerHTML = originalText;
            btn.style.background = '';
            btn.disabled = false;
            msg.remove();
          }, 4000);
        }, 1500);
      });
    }
  };

  // --- Initialize Everything ---
  function init() {
    ThemeManager.init();
    MobileNav.init();
    ScrollReveal.init();
    ActiveNav.init();
    HeaderScroll.init();
    SmoothScroll.init();
    CounterAnimation.init();
    KeyboardNav.init();
    ContactForm.init();
  }

  // Expose theme toggle globally
  window.toggleTheme = () => ThemeManager.toggle();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
