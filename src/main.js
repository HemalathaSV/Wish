import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './styles.css';
import { content } from './content.js';
import { createAudioController } from './audio.js';
import { createSkyBackdrop } from './scenes/backdrop.js';
import { createSparkleCursor } from './effects/sparkleCursor.js';
import { renderMilestonePhotos, loadImageSafe } from './utils/mediaLoader.js';
import {
  animateHeroTitle3D,
  animateEntryShowcase3D,
  initMilestonePhoto3D
} from './effects/photo3D.js';

gsap.registerPlugin(ScrollTrigger);

const dom = {
  canvas: document.getElementById('webgl-canvas'),
  sparkleCanvas: document.getElementById('sparkle-canvas'),
  scrollProgressTrack: document.getElementById('scroll-progress-track'),
  scrollProgressFill: document.getElementById('scroll-progress-fill'),
  loadingScreen: document.getElementById('loading-screen'),
  loadingLabel: document.getElementById('loading-label'),
  heartFillRect: document.getElementById('heart-fill-rect'),
  entryGate: document.getElementById('entry-gate'),
  giftBoxTrigger: document.getElementById('gift-box-trigger'),
  openGiftBtn: document.getElementById('open-gift-btn'),
  openBtnLabel: document.getElementById('open-btn-label'),
  gateKannada: document.getElementById('gate-kannada'),
  gateEnglish: document.getElementById('gate-english'),
  audioControl: document.getElementById('audio-control'),
  muteToggleBtn: document.getElementById('mute-toggle-btn'),
  journeyContainer: document.getElementById('journey-container'),

  // Entry Showcase
  entryShowcase: document.getElementById('entry-showcase'),
  entryFloatingHeader: document.getElementById('entry-floating-header'),
  entryPhotoFrame: document.getElementById('entry-photo-frame'),
  entryPhotoImg: document.getElementById('entry-photo-img'),

  // Prologue / Gift Surprise Thank-You
  welcomeDate: document.getElementById('welcome-date'),
  welcomeCouple: document.getElementById('welcome-couple'),
  counterMarriage: document.getElementById('counter-marriage'),
  counterMarriageSince: document.getElementById('counter-marriage-since'),
  counterLove: document.getElementById('counter-love'),
  counterLoveSince: document.getElementById('counter-love-since'),
  prologueTitle: document.getElementById('prologue-title'),
  prologueCaption: document.getElementById('prologue-caption'),

  // School
  starsDriftCaption: document.getElementById('stars-drift-caption'),
  schoolStoryCard: document.getElementById('school-story-card'),
  schoolYear: document.getElementById('school-year'),
  schoolTitle: document.getElementById('school-title'),
  schoolCaption: document.getElementById('school-caption'),
  schoolKannada: document.getElementById('school-kannada'),
  schoolKannadaEn: document.getElementById('school-kannada-en'),
  photoSlotSchool: document.getElementById('photo-slot-school'),

  // Small Fight / College
  collegeYear: document.getElementById('college-year'),
  collegeTitle: document.getElementById('college-title'),
  collegeCaption: document.getElementById('college-caption'),
  photoSlotCollege: document.getElementById('photo-slot-college'),

  // Parents' Wedding
  weddingYear: document.getElementById('wedding-year'),
  weddingTitle: document.getElementById('wedding-title'),
  weddingCaption: document.getElementById('wedding-caption'),
  weddingKannada: document.getElementById('wedding-kannada'),
  weddingKannadaEn: document.getElementById('wedding-kannada-en'),
  photoSlotWedding: document.getElementById('photo-slot-wedding'),

  // Blessing
  blessingYear: document.getElementById('blessing-year'),
  blessingTitle: document.getElementById('blessing-title'),
  blessingCaption: document.getElementById('blessing-caption'),
  blessingKannada: document.getElementById('blessing-kannada'),
  blessingKannadaEn: document.getElementById('blessing-kannada-en'),
  photoSlotBlessing: document.getElementById('photo-slot-blessing'),

  // Brother 2003
  brother2003Year: document.getElementById('brother2003-year'),
  brother2003Title: document.getElementById('brother2003-title'),
  brother2003Caption: document.getElementById('brother2003-caption'),
  photoSlotBrother2003: document.getElementById('photo-slot-brother2003'),

  // Surabhi 2006
  surabhi2006Year: document.getElementById('surabhi2006-year'),
  surabhi2006Title: document.getElementById('surabhi2006-title'),
  surabhi2006Caption: document.getElementById('surabhi2006-caption'),
  photoSlotSurabhi2006: document.getElementById('photo-slot-surabhi2006'),

  // Family Group
  familyGroupYear: document.getElementById('family-group-year'),
  familyGroupTitle: document.getElementById('family-group-title'),
  familyGroupCaption: document.getElementById('family-group-caption'),
  familyGroupKannada: document.getElementById('family-group-kannada'),
  familyGroupKannadaEn: document.getElementById('family-group-kannada-en'),
  photoSlotFamilyGroup: document.getElementById('photo-slot-family-group'),

  // Dream Home 2019
  homeYear: document.getElementById('home-year'),
  homeTitle: document.getElementById('home-title'),
  homeCaption: document.getElementById('home-caption'),
  homeKannada: document.getElementById('home-kannada'),
  homeKannadaEn: document.getElementById('home-kannada-en'),
  photoSlotHome: document.getElementById('photo-slot-home'),

  // Marriage Moments
  marriageMomentsYear: document.getElementById('marriage-moments-year'),
  marriageMomentsTitle: document.getElementById('marriage-moments-title'),
  marriageMomentsCaption: document.getElementById('marriage-moments-caption'),
  marriageMomentsKannada: document.getElementById('marriage-moments-kannada'),
  marriageMomentsKannadaEn: document.getElementById('marriage-moments-kannada-en'),
  photoSlotMarriageMoments: document.getElementById('photo-slot-marriage-moments'),

  // Letter & Finale
  letterSubtitle: document.getElementById('letter-subtitle'),
  letterTitle: document.getElementById('letter-title'),
  letterParagraphs: document.getElementById('letter-paragraphs'),
  letterSignKn: document.getElementById('letter-sign-kn'),
  letterSignEn: document.getElementById('letter-sign-en'),
  photoSlotLetter: document.getElementById('photo-slot-letter'),
  finaleNames: document.getElementById('finale-names'),
  finaleEnPara: document.getElementById('finale-en-para'),
  finaleKnPara: document.getElementById('finale-kn-para'),
  finaleSignedKn: document.getElementById('finale-signed-kn'),
  finaleSignedEn: document.getElementById('finale-signed-en'),
  photoSlotFinale: document.getElementById('photo-slot-finale'),
  replayBtn: document.getElementById('replay-btn'),
  replayBtnLabel: document.getElementById('replay-btn-label')
};

function getMilestoneCounts() {
  const parsedAnniv = new Date(content.anniversaryDate);
  const refYear = Number.isNaN(parsedAnniv.getTime())
    ? new Date().getFullYear()
    : parsedAnniv.getFullYear();

  return {
    marriageYears: Math.max(1, refYear - content.marriageYear),
    loveYears: Math.max(1, refYear - content.loveStartYear)
  };
}

function getChapter(id) {
  return content.chapters.find((c) => c.id === id) || {};
}

function populateFromContent() {
  document.title = `25th Anniversary — ${content.dadName} & ${content.momName}`;

  dom.gateKannada.textContent = content.gate.kannada;
  dom.gateEnglish.textContent = content.gate.english;
  dom.openBtnLabel.textContent = content.gate.button;

  if (content.entryPhoto) {
    loadImageSafe(dom.entryPhotoImg, content.entryPhoto, {
      onError: () => {
        dom.entryShowcase.classList.add('is-hidden');
      }
    });
  } else {
    dom.entryShowcase.classList.add('is-hidden');
  }

  dom.welcomeDate.textContent = content.anniversaryDate;
  dom.welcomeCouple.textContent = `${content.dadName} & ${content.momName}`;
  dom.counterMarriageSince.textContent = `Since ${content.marriageYear}`;
  dom.counterLoveSince.textContent = `Since ${content.loveStartYear}`;

  const prologue = getChapter('prologue');
  dom.prologueTitle.textContent = prologue.title || '';
  dom.prologueCaption.textContent = prologue.caption || '';

  const school = getChapter('school');
  dom.schoolYear.textContent = school.year || '';
  dom.schoolTitle.textContent = school.title || '';
  dom.schoolCaption.textContent = school.caption || '';
  dom.schoolKannada.textContent = school.kannada || '';
  dom.schoolKannadaEn.textContent = school.kannadaMeaning || '';
  renderMilestonePhotos(dom.photoSlotSchool, school.photos, {
    altPrefix: 'School days memory'
  });

  const college = getChapter('college');
  dom.collegeYear.textContent = college.year || '';
  dom.collegeTitle.textContent = college.title || '';
  dom.collegeCaption.textContent = college.caption || '';
  renderMilestonePhotos(dom.photoSlotCollege, college.photos, {
    altPrefix: 'Young love memory'
  });

  const wedding = getChapter('wedding');
  dom.weddingYear.textContent = wedding.year || '';
  dom.weddingTitle.textContent = wedding.title || '';
  dom.weddingCaption.textContent = wedding.caption || '';
  dom.weddingKannada.textContent = wedding.kannada || '';
  dom.weddingKannadaEn.textContent = wedding.kannadaMeaning || '';
  renderMilestonePhotos(dom.photoSlotWedding, wedding.photos, {
    altPrefix: 'Parents wedding memory'
  });

  const blessing = getChapter('blessing');
  dom.blessingYear.textContent = blessing.year || '';
  dom.blessingTitle.textContent = blessing.title || '';
  dom.blessingCaption.textContent = blessing.caption || '';
  dom.blessingKannada.textContent = blessing.kannada || '';
  dom.blessingKannadaEn.textContent = blessing.kannadaMeaning || '';
  renderMilestonePhotos(dom.photoSlotBlessing, blessing.photos, {
    altPrefix: 'Divine blessing memory'
  });

  const brother2003 = getChapter('brother2003');
  dom.brother2003Year.textContent = brother2003.year || '';
  dom.brother2003Title.textContent = brother2003.title || '';
  dom.brother2003Caption.textContent = brother2003.caption || '';
  renderMilestonePhotos(dom.photoSlotBrother2003, brother2003.photos, {
    altPrefix: 'Likith childhood memory'
  });

  const surabhi2006 = getChapter('surabhi2006');
  dom.surabhi2006Year.textContent = surabhi2006.year || '';
  dom.surabhi2006Title.textContent = surabhi2006.title || '';
  dom.surabhi2006Caption.textContent = surabhi2006.caption || '';
  renderMilestonePhotos(dom.photoSlotSurabhi2006, surabhi2006.photos, {
    altPrefix: 'Surabhi childhood memory'
  });

  const familyGroup = getChapter('familyGroup');
  dom.familyGroupYear.textContent = familyGroup.year || '';
  dom.familyGroupTitle.textContent = familyGroup.title || '';
  dom.familyGroupCaption.textContent = familyGroup.caption || '';
  dom.familyGroupKannada.textContent = familyGroup.kannada || '';
  dom.familyGroupKannadaEn.textContent = familyGroup.kannadaMeaning || '';
  renderMilestonePhotos(dom.photoSlotFamilyGroup, familyGroup.photos, {
    altPrefix: 'Group family portrait'
  });

  const home = getChapter('home');
  dom.homeYear.textContent = home.year || '';
  dom.homeTitle.textContent = home.title || '';
  dom.homeCaption.textContent = home.caption || '';
  dom.homeKannada.textContent = home.kannada || '';
  dom.homeKannadaEn.textContent = home.kannadaMeaning || '';
  renderMilestonePhotos(dom.photoSlotHome, home.photos, {
    altPrefix: 'Dream home 2019'
  });

  const marriageMoments = getChapter('marriageMoments');
  dom.marriageMomentsYear.textContent = marriageMoments.year || '';
  dom.marriageMomentsTitle.textContent = marriageMoments.title || '';
  dom.marriageMomentsCaption.textContent = marriageMoments.caption || '';
  dom.marriageMomentsKannada.textContent = marriageMoments.kannada || '';
  dom.marriageMomentsKannadaEn.textContent = marriageMoments.kannadaMeaning || '';
  renderMilestonePhotos(dom.photoSlotMarriageMoments, marriageMoments.photos, {
    altPrefix: 'Family wedding celebration'
  });

  // Letter (2 paragraphs: 1 English, 1 Kannada, signed by Likith & Surabhi)
  dom.letterSubtitle.textContent = content.letter.subtitle || '';
  dom.letterTitle.textContent = content.letter.title || '';
  dom.letterParagraphs.innerHTML = '';

  const enCard = document.createElement('div');
  enCard.className = 'letter-paragraph-card';
  const enEl = document.createElement('p');
  enEl.className = 'letter-en-main';
  enEl.setAttribute('lang', 'en');
  enEl.textContent = content.letter.englishParagraph;
  enCard.appendChild(enEl);
  dom.letterParagraphs.appendChild(enCard);

  const knCard = document.createElement('div');
  knCard.className = 'letter-paragraph-card';
  const knEl = document.createElement('p');
  knEl.className = 'letter-kn-main';
  knEl.setAttribute('lang', 'kn');
  knEl.textContent = content.letter.kannadaParagraph;
  knCard.appendChild(knEl);
  dom.letterParagraphs.appendChild(knCard);

  dom.letterSignKn.textContent = content.letter.signature.kn;
  dom.letterSignEn.textContent = content.letter.signature.en;
  renderMilestonePhotos(dom.photoSlotLetter, content.letter.photos, {
    altPrefix: 'Amma and Appa portrait'
  });

  // Finale (Parents' photos + 2 paragraphs signed by Brother & Surabhi)
  dom.finaleNames.textContent = content.finale.namesLine;
  dom.finaleEnPara.textContent = content.finale.englishParagraph;
  dom.finaleKnPara.textContent = content.finale.kannadaParagraph;
  dom.finaleSignedKn.textContent = content.finale.signedKn;
  dom.finaleSignedEn.textContent = content.finale.signedEn;
  dom.replayBtnLabel.textContent = content.finale.replayLabel || 'Replay';
  renderMilestonePhotos(dom.photoSlotFinale, content.finale.photos, {
    altPrefix: 'Vishwanath and Pushpa portrait'
  });
}

function setHeartProgress(progress) {
  const clamped = Math.max(0, Math.min(1, progress));
  const y = 110 * (1 - clamped);
  dom.heartFillRect.setAttribute('y', String(y));
}

async function runLoadingSequence() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state = { progress: 0 };

  const tween = gsap.to(state, {
    progress: 0.72,
    duration: reducedMotion ? 0.1 : 0.75,
    ease: 'power2.out',
    onUpdate: () => setHeartProgress(state.progress)
  });

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  tween.kill();
  await new Promise((resolve) => {
    gsap.to(state, {
      progress: 1,
      duration: reducedMotion ? 0.05 : 0.45,
      ease: 'power2.out',
      onUpdate: () => setHeartProgress(state.progress),
      onComplete: resolve
    });
  });

  dom.loadingLabel.textContent = 'Ready';
  dom.loadingScreen.classList.add('is-done');
  dom.entryGate.classList.add('is-visible');
}

function animateCounterPair(marriageEl, loveEl, reducedMotion) {
  const { marriageYears, loveYears } = getMilestoneCounts();

  if (reducedMotion) {
    marriageEl.textContent = String(marriageYears);
    loveEl.textContent = String(loveYears);
    return;
  }

  const counterState = { marriage: 0, love: 0 };
  gsap.to(counterState, {
    marriage: marriageYears,
    love: loveYears,
    duration: 1.45,
    ease: 'power2.out',
    onUpdate: () => {
      marriageEl.textContent = String(Math.round(counterState.marriage));
      loveEl.textContent = String(Math.round(counterState.love));
    }
  });
}

function initScrollTimelines(backdrop) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasEntryShowcase = !dom.entryShowcase.classList.contains('is-hidden');

  backdrop.setUnlocked(true);
  backdrop.setTwoStarsProgress(0);
  backdrop.setTwoStarsWeight(hasEntryShowcase ? 0 : 1);
  backdrop.setVPBrandVisibility(hasEntryShowcase ? 0 : 1);

  if (hasEntryShowcase) {
    animateHeroTitle3D(dom.entryFloatingHeader, reducedMotion);
  }
  if (document.body.classList.contains('no-webgl')) {
    animateEntryShowcase3D(dom.entryPhotoFrame, reducedMotion);
  }

  // Global top scroll progress hairline & ambient depth
  ScrollTrigger.create({
    trigger: dom.journeyContainer,
    start: 'top top',
    end: 'bottom bottom',
    scrub: 0.4,
    onUpdate: (self) => {
      backdrop.setScrollProgress(self.progress);
      dom.scrollProgressFill.style.transform = `scaleX(${self.progress})`;
    }
  });

  // Hide VP monogram on hero #entry-showcase and fade it cleanly in once scrolled past it
  if (hasEntryShowcase) {
    ScrollTrigger.create({
      trigger: '#entry-showcase',
      start: 'top top',
      end: 'bottom top',
      scrub: 0.45,
      onUpdate: (self) => {
        const scrollOut = Math.max(0, Math.min(1, self.progress * 1.15));
        backdrop.setEntryShowcaseState({
          isActive: scrollOut < 0.98,
          weight: 1 - scrollOut,
          scrollOut
        });
        backdrop.setVPBrandVisibility(Math.max(0, Math.min(1, (self.progress - 0.65) / 0.35)));
      },
      onLeave: () => {
        backdrop.setEntryShowcaseState({ isActive: false, weight: 0, scrollOut: 1 });
        backdrop.setVPBrandVisibility(1);
      },
      onEnterBack: () => {
        backdrop.setEntryShowcaseState({ isActive: true, weight: 1, scrollOut: 0 });
      }
    });

    ScrollTrigger.create({
      trigger: '#journey-welcome',
      start: 'top 90%',
      end: 'top 35%',
      scrub: true,
      onUpdate: (self) => {
        backdrop.setTwoStarsWeight(self.progress);
      }
    });
  }

  let welcomeCounted = false;
  ScrollTrigger.create({
    trigger: '#journey-welcome',
    start: 'top 78%',
    once: true,
    onEnter: () => {
      if (welcomeCounted) return;
      welcomeCounted = true;
      animateCounterPair(dom.counterMarriage, dom.counterLove, reducedMotion);
    }
  });

  // Milestone 2: Two Stars -> Heart Union & School Days
  const unionSection = document.getElementById('chapter-stars-union');
  const unionTl = gsap.timeline({
    scrollTrigger: {
      trigger: unionSection,
      start: 'top 70%',
      end: 'bottom bottom',
      scrub: 0.75,
      onUpdate: (self) => {
        backdrop.setTwoStarsProgress(self.progress);
      }
    }
  });

  unionTl
    .fromTo(
      dom.starsDriftCaption,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.22, ease: 'power2.out' },
      0.04
    )
    .to(
      dom.starsDriftCaption,
      { opacity: 0, y: -14, duration: 0.18, ease: 'power2.in' },
      0.38
    )
    .fromTo(
      dom.schoolStoryCard,
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.34, ease: 'power2.out' },
      0.52
    );

  // Fade out Two Stars heart gently as we enter College
  ScrollTrigger.create({
    trigger: '#chapter-college',
    start: 'top 95%',
    end: 'top 35%',
    scrub: true,
    onUpdate: (self) => {
      backdrop.setTwoStarsWeight(1 - self.progress);
    }
  });

  // Milestone 3a/b: College -> Parents' Wedding Petals & Fireworks
  const collegeEl = document.getElementById('chapter-college');
  const weddingEl = document.getElementById('chapter-wedding');
  ScrollTrigger.create({
    trigger: collegeEl,
    start: 'top 85%',
    endTrigger: weddingEl,
    end: 'bottom 20%',
    scrub: 0.5,
    onUpdate: (self) => {
      const p = self.progress;
      const edgeFade = p < 0.12 ? p / 0.12 : p > 0.85 ? (1 - p) / 0.15 : 1;
      backdrop.setSceneState('wedding', {
        isActive: self.isActive,
        progress: p,
        weight: Math.max(0, Math.min(1, edgeFade))
      });
    },
    onLeave: () => backdrop.setSceneState('wedding', { isActive: false, progress: 1, weight: 0 }),
    onLeaveBack: () => backdrop.setSceneState('wedding', { isActive: false, progress: 0, weight: 0 })
  });

  // Milestone 3c: Quiet Spiritual Blessing (Glowing Deepa + Rising Petals)
  const blessingEl = document.getElementById('chapter-blessing');
  ScrollTrigger.create({
    trigger: blessingEl,
    start: 'top 80%',
    end: 'bottom 20%',
    scrub: 0.5,
    onUpdate: (self) => {
      const p = self.progress;
      const edgeFade = p < 0.18 ? p / 0.18 : p > 0.82 ? (1 - p) / 0.18 : 1;
      backdrop.setSceneState('blessing', {
        isActive: self.isActive,
        progress: p,
        weight: Math.max(0, Math.min(1, edgeFade))
      });
    },
    onLeave: () => backdrop.setSceneState('blessing', { isActive: false, progress: 1, weight: 0 }),
    onLeaveBack: () => backdrop.setSceneState('blessing', { isActive: false, progress: 0, weight: 0 })
  });

  // Milestone 4: 3D Dream Home (2019) rising across Brother 2003 -> Surabhi 2006 -> Group -> Home -> Marriage Moments
  const milestone4El = document.getElementById('milestone4-stage');
  ScrollTrigger.create({
    trigger: milestone4El,
    start: 'top 78%',
    end: 'bottom 22%',
    scrub: 0.65,
    onUpdate: (self) => {
      const p = self.progress;
      const edgeFade = p < 0.08 ? p / 0.08 : p > 0.9 ? (1 - p) / 0.1 : 1;
      const buildProgress = Math.min(1, p * 1.45);
      backdrop.setSceneState('dreamHome', {
        isActive: self.isActive,
        progress: buildProgress,
        weight: Math.max(0, Math.min(1, edgeFade))
      });
    },
    onLeave: () => backdrop.setSceneState('dreamHome', { isActive: false, progress: 1, weight: 0 }),
    onLeaveBack: () => backdrop.setSceneState('dreamHome', { isActive: false, progress: 0, weight: 0 })
  });

  // Milestone 5: Letter & Finale Fireworks + Petals
  const milestone5El = document.getElementById('milestone5-stage');
  ScrollTrigger.create({
    trigger: milestone5El,
    start: 'top 75%',
    end: 'bottom bottom',
    scrub: 0.5,
    onUpdate: (self) => {
      const p = self.progress;
      const edgeFade = p < 0.12 ? p / 0.12 : 1;
      backdrop.setSceneState('finale', {
        isActive: self.isActive,
        progress: p,
        weight: Math.max(0, Math.min(1, edgeFade))
      });
    },
    onLeaveBack: () => backdrop.setSceneState('finale', { isActive: false, progress: 0, weight: 0 })
  });

  if (!reducedMotion) {
    gsap.utils.toArray('.is-reveal-card').forEach((card) => {
      gsap.from(card, {
        y: 30,
        opacity: 0,
        duration: 0.85,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 84%',
          once: true
        }
      });
    });

    gsap.utils.toArray('.letter-paragraph-card').forEach((para, idx) => {
      gsap.from(para, {
        y: 22,
        opacity: 0,
        duration: 0.75,
        delay: idx * 0.12,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: para,
          start: 'top 86%',
          once: true
        }
      });
    });
  } else {
    gsap.utils.toArray('.is-reveal-card, .letter-paragraph-card').forEach((el) => {
      gsap.from(el, {
        opacity: 0,
        duration: 0.45,
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true
        }
      });
    });
  }

  initMilestonePhoto3D(reducedMotion);
  ScrollTrigger.refresh();
}

function initApp() {
  populateFromContent();

  const backdrop = createSkyBackdrop(dom.canvas, {
    entryPhotoPath: content.entryPhoto
  });
  if (!backdrop.supported) {
    document.body.classList.add('no-webgl');
  }

  createSparkleCursor(dom.sparkleCanvas);

  const audio = createAudioController({
    src: content.music,
    onStateChange: ({ muted }) => {
      dom.muteToggleBtn.classList.toggle('is-muted', muted);
      dom.muteToggleBtn.setAttribute('aria-pressed', String(muted));
      dom.muteToggleBtn.setAttribute(
        'aria-label',
        muted
          ? 'Unmute background music (Adey Bhoomi Adey Bhanu)'
          : 'Mute background music (Adey Bhoomi Adey Bhanu)'
      );
    }
  });

  dom.muteToggleBtn.addEventListener('click', () => {
    audio.toggleMute();
  });

  dom.replayBtn.addEventListener('click', () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  });

  let isOpened = false;

  async function handleUnlock() {
    if (isOpened) return;
    isOpened = true;

    audio.unlockAndPlay();
    backdrop.triggerGiftBurst();

    dom.entryGate.classList.add('is-opening');

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gateDelay = reducedMotion ? 80 : 750;

    setTimeout(() => {
      dom.entryGate.classList.add('is-dismissed');
      document.body.classList.remove('is-locked');

      dom.audioControl.classList.remove('is-hidden');
      dom.scrollProgressTrack.classList.remove('is-hidden');
      dom.journeyContainer.classList.remove('is-hidden');
      dom.journeyContainer.setAttribute('aria-hidden', 'false');

      initScrollTimelines(backdrop);

      setTimeout(() => {
        dom.entryGate.classList.add('is-hidden');
      }, 650);
    }, gateDelay);
  }

  dom.openGiftBtn.addEventListener('click', handleUnlock);
  dom.giftBoxTrigger.addEventListener('click', handleUnlock);

  runLoadingSequence();
}

initApp();
