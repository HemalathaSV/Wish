import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Interactive 3D tilt + golden-heater specular sheen.
 * Pointer/touch tilt runs on the inner layer while GSAP scroll choreography
 * runs on the outer card wrapper so transforms never overwrite each other.
 */
export function attachInteractive3DTilt(outerEl, tiltTargetEl, { maxTilt = 9, reducedMotion = false } = {}) {
  if (!outerEl || !tiltTargetEl || reducedMotion) return;

  const isCoarse = window.matchMedia('(pointer: coarse)').matches;
  const effectiveTilt = isCoarse ? Math.min(5, maxTilt) : maxTilt;

  let rafPending = false;
  let targetRx = 0;
  let targetRy = 0;
  let glintX = 50;
  let glintY = 50;

  function applyTransform() {
    rafPending = false;
    tiltTargetEl.style.setProperty('--rx', `${targetRx.toFixed(2)}deg`);
    tiltTargetEl.style.setProperty('--ry', `${targetRy.toFixed(2)}deg`);
    tiltTargetEl.style.setProperty('--glint-x', `${glintX.toFixed(1)}%`);
    tiltTargetEl.style.setProperty('--glint-y', `${glintY.toFixed(1)}%`);
  }

  function queueUpdate() {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(applyTransform);
    }
  }

  function updateFromClient(clientX, clientY) {
    const rect = outerEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((clientY - rect.top) / rect.height) * 2 - 1;

    targetRy = Math.max(-1, Math.min(1, nx)) * effectiveTilt;
    targetRx = Math.max(-1, Math.min(1, -ny)) * effectiveTilt;
    glintX = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    glintY = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    tiltTargetEl.classList.add('is-tilting');
    queueUpdate();
  }

  function resetTilt() {
    targetRx = 0;
    targetRy = 0;
    glintX = 50;
    glintY = 50;
    tiltTargetEl.classList.remove('is-tilting');
    queueUpdate();
  }

  outerEl.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    updateFromClient(e.clientX, e.clientY);
  }, { passive: true });

  outerEl.addEventListener('pointerleave', resetTilt, { passive: true });

  outerEl.addEventListener('touchmove', (e) => {
    if (!e.touches || !e.touches[0]) return;
    updateFromClient(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  outerEl.addEventListener('touchend', resetTilt, { passive: true });
}

/**
 * Impressive 3D entrance & subtle continuous perspective motion for the
 * "Happy 25th Anniversary" and "Vishwanath & Pushpa" hero headlines.
 */
export function animateHeroTitle3D(headerEl, reducedMotion) {
  if (!headerEl) return;
  const titleEl = headerEl.querySelector('.hero-3d-kicker');
  const coupleEl = headerEl.querySelector('.hero-3d-names');

  if (reducedMotion) {
    gsap.fromTo(
      [titleEl, coupleEl].filter(Boolean),
      { opacity: 0 },
      { opacity: 1, duration: 0.55, stagger: 0.12, ease: 'power1.out' }
    );
    return;
  }

  if (titleEl) {
    gsap.fromTo(
      titleEl,
      {
        opacity: 0,
        y: -26,
        z: -140,
        rotateX: 48,
        scale: 0.84,
        transformPerspective: 1100
      },
      {
        opacity: 1,
        y: 0,
        z: 0,
        rotateX: 0,
        scale: 1,
        duration: 1.15,
        ease: 'power3.out'
      }
    );
  }

  if (coupleEl) {
    gsap.fromTo(
      coupleEl,
      {
        opacity: 0,
        y: 26,
        z: -180,
        rotateX: -36,
        rotateY: 10,
        scale: 0.82,
        transformPerspective: 1100
      },
      {
        opacity: 1,
        y: 0,
        z: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        duration: 1.3,
        delay: 0.18,
        ease: 'power3.out',
        onComplete: () => {
          coupleEl.classList.add('is-floating-3d');
        }
      }
    );
  }
}

export function animateEntryShowcase3D(frameEl, reducedMotion) {
  if (!frameEl) return;
  const innerEl = frameEl.querySelector('.entry-photo-3d-inner') || frameEl;

  attachInteractive3DTilt(frameEl, innerEl, { maxTilt: 6, reducedMotion });

  if (reducedMotion) {
    gsap.fromTo(frameEl, { opacity: 0 }, { opacity: 1, duration: 0.5 });
    return;
  }

  gsap.fromTo(
    frameEl,
    {
      opacity: 0,
      scale: 0.82,
      rotateX: 12,
      z: -120,
      transformPerspective: 1200
    },
    {
      opacity: 1,
      scale: 1,
      rotateX: 0,
      z: 0,
      duration: 1.25,
      ease: 'power3.out',
      clearProps: 'transform'
    }
  );
}

/**
 * Controlled 3D spatial stage entrance choreography, scroll progression stepping
 * for multi-photo chapters, subtle Ken Burns drift, and active-card pointer tilt.
 */
export function initMilestonePhoto3D(reducedMotion) {
  const isSmallScreen = window.innerWidth < 768;
  const containers = gsap.utils.toArray('.milestone-photo-reveal');

  containers.forEach((container) => {
    if (container.classList.contains('is-hidden')) return;
    const stage = container.querySelector('.spatial-stage');
    if (!stage) return;

    const cards = Array.from(container.querySelectorAll('.milestone-photo-card'));
    cards.forEach((card) => {
      const inner = card.querySelector('.photo-card-3d-inner') || card;
      const img = card.querySelector('img');

      attachInteractive3DTilt(card, inner, {
        maxTilt: isSmallScreen ? 4 : 8,
        reducedMotion
      });

      if (!reducedMotion && img) {
        gsap.fromTo(
          img,
          { scale: 1 },
          {
            scale: 1.045,
            duration: 9,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut'
          }
        );
      }
    });

    if (reducedMotion) {
      gsap.fromTo(
        stage,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.55,
          ease: 'power1.out',
          scrollTrigger: {
            trigger: container,
            start: 'top 86%',
            once: true
          }
        }
      );
      return;
    }

    gsap.fromTo(
      stage,
      {
        opacity: 0,
        y: isSmallScreen ? 22 : 34,
        scale: 0.94,
        rotateX: isSmallScreen ? 4 : 7,
        transformPerspective: 1100
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        rotateX: 0,
        duration: 0.9,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: container,
          start: 'top 85%',
          once: true
        }
      }
    );

    // Gentle scroll-linked step through multi-photo chapters when user hasn't manually stepped
    const stageApi = container._spatialStage;
    if (stageApi && stageApi.getCount() > 1) {
      ScrollTrigger.create({
        trigger: container,
        start: 'top 60%',
        end: 'bottom 25%',
        onUpdate: (self) => {
          if (stageApi.hasUserInteracted()) return;
          const count = stageApi.getCount();
          const idx = Math.min(count - 1, Math.floor(self.progress * count));
          stageApi.stepFromScroll(idx);
        }
      });
    }
  });
}
