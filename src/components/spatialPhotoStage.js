/**
 * 3D Spatial Photo Stage / Carousel controller.
 * - Active photo stands forward at scale(1), blur(0), opacity(1) with blood-red & warm heater framing.
 * - Neighboring photos sit back & beside it in 3D depth with subtle blur and reduced opacity.
 * - 650ms cubic-bezier(0.4, 0, 0.2, 1) transitions guarded by an animation lock.
 * - Supports Prev/Next buttons, clicking side photos, touch swipe, keyboard arrows, and gentle scroll progression.
 * - Honors prefers-reduced-motion with clean crossfades.
 */
export function mountSpatialPhotoStage(containerEl, cards, { label = 'Memories' } = {}) {
  if (!containerEl || !Array.isArray(cards) || cards.length === 0) return null;

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeIndex = 0;
  let isAnimating = false;
  let lockTimer = null;
  let userInteracted = false;

  const stage = document.createElement('div');
  stage.className = cards.length === 1 ? 'spatial-stage is-single-stage' : 'spatial-stage is-multi-stage';
  stage.setAttribute('role', 'region');
  stage.setAttribute('aria-roledescription', cards.length > 1 ? '3D photo gallery' : 'Photo frame');
  stage.setAttribute('aria-label', label);
  if (cards.length > 1) {
    stage.tabIndex = 0;
  }

  const track = document.createElement('div');
  track.className = 'spatial-track';
  cards.forEach((card) => track.appendChild(card));
  stage.appendChild(track);

  let prevBtn = null;
  let nextBtn = null;
  let counterEl = null;
  let dotsWrap = null;
  let controlsEl = null;

  function buildControls() {
    if (controlsEl) controlsEl.remove();
    if (cards.length <= 1) return;

    controlsEl = document.createElement('div');
    controlsEl.className = 'spatial-controls';

    prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'spatial-nav-btn';
    prevBtn.setAttribute('aria-label', 'Previous photo');
    prevBtn.innerHTML = '<span aria-hidden="true">&#8249;</span>';

    dotsWrap = document.createElement('div');
    dotsWrap.className = 'spatial-dots';
    cards.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'spatial-dot';
      dot.setAttribute('aria-label', `Show photo ${idx + 1} of ${cards.length}`);
      dot.addEventListener('click', () => {
        userInteracted = true;
        goTo(idx);
      });
      dotsWrap.appendChild(dot);
    });

    counterEl = document.createElement('span');
    counterEl.className = 'spatial-counter';
    counterEl.setAttribute('aria-live', 'polite');

    nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'spatial-nav-btn';
    nextBtn.setAttribute('aria-label', 'Next photo');
    nextBtn.innerHTML = '<span aria-hidden="true">&#8250;</span>';

    prevBtn.addEventListener('click', () => {
      userInteracted = true;
      step(-1);
    });
    nextBtn.addEventListener('click', () => {
      userInteracted = true;
      step(1);
    });

    controlsEl.appendChild(prevBtn);
    controlsEl.appendChild(dotsWrap);
    controlsEl.appendChild(counterEl);
    controlsEl.appendChild(nextBtn);
    stage.appendChild(controlsEl);
  }

  function getSignedOffset(index, current, total) {
    if (total <= 1) return 0;
    if (total === 2) {
      if (index === current) return 0;
      return current === 0 ? 1 : -1;
    }
    let diff = index - current;
    const half = total / 2;
    if (diff > half) diff -= total;
    if (diff < -half) diff += total;
    return diff;
  }

  function applyPositions() {
    const total = cards.length;
    if (total === 0) {
      containerEl.classList.add('is-hidden');
      return;
    }

    if (activeIndex >= total) activeIndex = total - 1;

    cards.forEach((card, idx) => {
      const offset = getSignedOffset(idx, activeIndex, total);
      card.classList.remove('is-active', 'is-prev', 'is-next', 'is-far-prev', 'is-far-next', 'is-hidden-slide');
      card.dataset.offset = String(offset);

      if (offset === 0) {
        card.classList.add('is-active');
        card.setAttribute('aria-hidden', 'false');
        card.tabIndex = -1;
      } else if (offset === -1) {
        card.classList.add('is-prev');
        card.setAttribute('aria-hidden', 'true');
      } else if (offset === 1) {
        card.classList.add('is-next');
        card.setAttribute('aria-hidden', 'true');
      } else if (offset === -2) {
        card.classList.add('is-far-prev');
        card.setAttribute('aria-hidden', 'true');
      } else if (offset === 2) {
        card.classList.add('is-far-next');
        card.setAttribute('aria-hidden', 'true');
      } else {
        card.classList.add('is-hidden-slide');
        card.setAttribute('aria-hidden', 'true');
      }
    });

    if (counterEl) {
      counterEl.textContent = `${activeIndex + 1} / ${total}`;
    }

    if (dotsWrap) {
      Array.from(dotsWrap.children).forEach((dot, idx) => {
        const isCurrent = idx === activeIndex;
        dot.classList.toggle('is-active', isCurrent);
        dot.setAttribute('aria-current', isCurrent ? 'true' : 'false');
      });
    }
  }

  function lockTransition() {
    if (reducedMotionQuery.matches) return;
    isAnimating = true;
    if (lockTimer) clearTimeout(lockTimer);
    lockTimer = setTimeout(() => {
      isAnimating = false;
      lockTimer = null;
    }, 660);
  }

  function goTo(targetIndex, { force = false } = {}) {
    if (cards.length <= 1) return;
    if (isAnimating && !force) return;
    const next = ((targetIndex % cards.length) + cards.length) % cards.length;
    if (next === activeIndex) return;

    lockTransition();
    activeIndex = next;
    applyPositions();
  }

  function step(delta) {
    goTo(activeIndex + delta);
  }

  // Click side card to bring it into forward 3D focus
  cards.forEach((card) => {
    card.addEventListener('click', () => {
      const currentIdx = cards.indexOf(card);
      if (currentIdx !== -1 && currentIdx !== activeIndex) {
        userInteracted = true;
        goTo(currentIdx);
      }
    });
  });

  // Keyboard arrow navigation
  stage.addEventListener('keydown', (e) => {
    if (cards.length <= 1) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      userInteracted = true;
      step(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      userInteracted = true;
      step(-1);
    }
  });

  // Touch swipe support (horizontal swipe without blocking vertical pan-y scroll)
  let touchStartX = 0;
  let touchStartY = 0;
  stage.addEventListener('touchstart', (e) => {
    if (!e.touches || !e.touches[0]) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  stage.addEventListener('touchend', (e) => {
    if (cards.length <= 1 || !e.changedTouches || !e.changedTouches[0]) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      userInteracted = true;
      step(dx < 0 ? 1 : -1);
    }
  }, { passive: true });

  buildControls();
  applyPositions();
  containerEl.appendChild(stage);

  return {
    stage,
    getCount: () => cards.length,
    hasUserInteracted: () => userInteracted,
    stepFromScroll(targetIndex) {
      if (userInteracted || cards.length <= 1 || isAnimating) return;
      const clamped = Math.max(0, Math.min(cards.length - 1, targetIndex));
      if (clamped !== activeIndex) {
        goTo(clamped);
      }
    },
    removeCard(cardEl) {
      const idx = cards.indexOf(cardEl);
      if (idx === -1) return;
      cards.splice(idx, 1);
      cardEl.remove();
      if (cards.length === 0) {
        if (lockTimer) clearTimeout(lockTimer);
        containerEl.classList.add('is-hidden');
        stage.remove();
        return;
      }
      stage.className = cards.length === 1 ? 'spatial-stage is-single-stage' : 'spatial-stage is-multi-stage';
      if (activeIndex >= cards.length) activeIndex = cards.length - 1;
      buildControls();
      applyPositions();
    }
  };
}
