(() => {
  'use strict';
  document.documentElement.classList.add('js');

  // Brand intro: reveal the centered WALQORA wordmark, draw the underline, then hand off to the hero.
  const introScreen = document.getElementById('introScreen');
  const introSkip = document.getElementById('introSkip');
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let introTimer = null;
  const finishIntro = () => {
    if (!introScreen || introScreen.hidden) return;
    window.clearTimeout(introTimer);
    document.body.classList.remove('intro-playing');
    document.body.classList.add('intro-complete');
    introScreen.classList.add('intro-exit');
    window.setTimeout(() => {
      introScreen.hidden = true;
      introScreen.remove();
    }, 900);
  };
  if (introScreen && !reduceMotion) {
    document.body.classList.add('intro-playing');
    requestAnimationFrame(() => introScreen.classList.add('intro-start'));
    introTimer = window.setTimeout(finishIntro, 2500);
    if (introSkip) introSkip.addEventListener('click', finishIntro);
  } else if (introScreen) {
    introScreen.remove();
    document.body.classList.add('intro-complete');
  }

  const config = window.WALQORA_CONFIG || {};
  const progress = document.getElementById('scrollProgress');
  const header = document.getElementById('siteHeader');
  const heroArt = document.getElementById('heroArt');
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');

  // Scroll progress + header state + very subtle artwork parallax.
  let ticking = false;
  const updateScrollState = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = `${maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0}%`;
    if (header) header.classList.toggle('scrolled', window.scrollY > 28);
    if (heroArt && window.innerWidth > 720) {
      const shift = Math.min(window.scrollY * 0.04, 36);
      heroArt.style.setProperty('--scroll-shift', `${shift}px`);
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollState);
      ticking = true;
    }
  }, { passive: true });
  updateScrollState();

  // Reveal text and panels as they enter the viewport. All content remains visible if IO is unavailable.
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -4% 0px' });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }

  // Mobile navigation.
  const closeMenu = () => {
    if (!menuToggle || !mainNav) return;
    mainNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
  };
  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const open = mainNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });
    mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
    document.addEventListener('click', event => {
      if (mainNav.classList.contains('open') && !mainNav.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
    });
  }

  // Fill the contact details from one small config file.
  const email = String(config.email || '').trim();
  const phone = String(config.phone || '').trim();
  const linkedin = String(config.linkedin || '').trim();
  const emailLink = document.getElementById('emailLink');
  const emailText = document.getElementById('emailText');
  const phoneLink = document.getElementById('phoneLink');
  const phoneText = document.getElementById('phoneText');
  const linkedinLink = document.getElementById('linkedinLink');
  const linkedinText = document.getElementById('linkedinText');
  const isPlaceholder = value => !value || /YOUR_|ADD_|XXXXXXXX|example\.com/i.test(value);
  const emailReady = !isPlaceholder(email) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (emailReady) {
    if (emailLink) emailLink.href = `mailto:${email}`;
    if (emailText) emailText.textContent = email;
  }
  if (!isPlaceholder(phone)) {
    const tel = phone.replace(/[^\d+]/g, '');
    if (phoneLink) phoneLink.href = `tel:${tel}`;
    if (phoneText) phoneText.textContent = phone;
  }
  if (!isPlaceholder(linkedin) && /^https:\/\//i.test(linkedin)) {
    if (linkedinLink) linkedinLink.href = linkedin;
    if (linkedinText) linkedinText.textContent = 'View Walqora on LinkedIn';
  }

  // Contact form: FormSubmit sends enquiries to the configured Walqora inbox.
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', async event => {
      event.preventDefault();
      if (!emailReady) {
        formStatus.textContent = 'Before the form can send enquiries, add your real business email in site-config.js.';
        formStatus.className = 'form-status error';
        return;
      }

      const submitButton = contactForm.querySelector('button[type="submit"]');
      const originalButtonText = submitButton ? submitButton.innerHTML : '';
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.innerHTML = 'Sending enquiry… <span>↗</span>';
      }
      formStatus.textContent = 'Sending your enquiry securely…';
      formStatus.className = 'form-status';

      const payload = Object.fromEntries(new FormData(contactForm).entries());
      payload._subject = `New Walqora website enquiry — ${payload.name || 'New contact'}`;
      payload._template = 'table';
      payload._replyto = payload.email || '';
      try {
        const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(email)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload)
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || result.success === false) {
          throw new Error(result.message || 'The form service could not accept the enquiry.');
        }
        contactForm.reset();
        formStatus.textContent = 'Thank you — your enquiry has been submitted. Walqora will be in touch soon.';
        formStatus.className = 'form-status success';
      } catch (error) {
        formStatus.textContent = 'Your enquiry could not be sent just now. Please email Walqora directly or try again.';
        formStatus.className = 'form-status error';
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.innerHTML = originalButtonText;
        }
      }
    });
  }

  // Project video modal.
  const videoModal = document.getElementById('videoModal');
  const video = document.getElementById('projectVideo');
  const videoTitle = document.getElementById('videoTitle');
  const videoPlaceholder = document.getElementById('videoPlaceholder');
  const closeVideo = document.getElementById('closeVideo');
  let previousFocus = null;

  const closeVideoModal = () => {
    if (!videoModal || !video) return;
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.style.display = 'none';
    if (videoPlaceholder) videoPlaceholder.style.display = 'grid';
    videoModal.classList.remove('open');
    videoModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (previousFocus) previousFocus.focus();
  };

  document.querySelectorAll('[data-video]').forEach(button => {
    button.addEventListener('click', () => {
      if (!videoModal || !video || !videoPlaceholder) return;
      previousFocus = button;
      const source = button.dataset.video;
      if (videoTitle) videoTitle.textContent = button.dataset.title || 'Project walkthrough';
      videoModal.classList.add('open');
      videoModal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      video.style.display = 'block';
      videoPlaceholder.style.display = 'none';
      video.onerror = () => {
        video.pause();
        video.style.display = 'none';
        videoPlaceholder.style.display = 'grid';
        videoPlaceholder.querySelector('strong').textContent = 'Demo video not added yet';
        videoPlaceholder.querySelector('p').innerHTML = `Add the recorded MP4 to the <code>assets</code> folder as <code>${source.split('/').pop()}</code>.`;
      };
      video.onloadeddata = () => { videoPlaceholder.style.display = 'none'; };
      video.src = source;
      video.load();
    });
  });
  if (closeVideo) closeVideo.addEventListener('click', closeVideoModal);
  if (videoModal) videoModal.addEventListener('click', event => { if (event.target === videoModal) closeVideoModal(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeMenu();
      if (videoModal && videoModal.classList.contains('open')) closeVideoModal();
    }
  });

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
