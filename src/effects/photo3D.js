import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Hero headline entrance for "Happy 25th Anniversary" and "Vishwanath & Pushpa".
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

/**
 * Clean scale-up entrance for the 2D entry photo fallback (no WebGL).
 */
export function animateEntryShowcase3D(frameEl, reducedMotion) {
  if (!frameEl) return;

  if (reducedMotion) {
    gsap.fromTo(frameEl, { opacity: 0 }, { opacity: 1, duration: 0.5 });
    return;
  }

  gsap.fromTo(
    frameEl,
    { opacity: 0, scale: 0.9 },
    {
      opacity: 1,
      scale: 1,
      duration: 0.9,
      ease: 'power2.out',
      clearProps: 'transform'
    }
  );
}

/**
 * Clean normal scale-up reveal when each milestone/finale photo slot becomes visible.
 */
export function initPhotoScaleReveal(reducedMotion) {
  const containers = gsap.utils.toArray('.milestone-photo-reveal');

  containers.forEach((container) => {
    if (container.classList.contains('is-hidden')) return;
    const cards = Array.from(container.querySelectorAll('.milestone-photo-card'));
    if (cards.length === 0) return;

    cards.forEach((card, idx) => {
      if (reducedMotion) {
        gsap.fromTo(
          card,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.45,
            ease: 'power1.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 88%',
              once: true
            }
          }
        );
        return;
      }

      gsap.fromTo(
        card,
        { opacity: 0, scale: 0.9 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.65,
          delay: idx * 0.1,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: card,
            start: 'top 86%',
            once: true
          }
        }
      );
    });
  });
}

export const initMilestonePhoto3D = initPhotoScaleReveal;
