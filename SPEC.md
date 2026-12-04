# 25th Anniversary 3D Story Website: Build Specification

Give this whole file to the Antigravity agent as the project brief. Build in the milestones listed at the end, one at a time.

---

## 1. Purpose and feeling

A private, surprise website for my parents' 25th wedding anniversary (30 years of love in total: about 5 years of love before marriage plus 25 years of marriage). It is a cinematic, scroll-driven 3D journey through their life: school and college love story, family acceptance, wedding, two children (2003 and 2006), the dream home, raising and educating the children, and today. It ends with a heartfelt letter from their daughter and a celebration finale.

**Tone:** warm, golden, emotional, elegant. Never flashy or gimmicky. Think soft candlelight, gold sparkle, deep midnight-blue and warm cream.

**Audience:** my parents, watching on a phone, a laptop, and possibly a TV. They are not technical, so everything must be obvious, smooth and forgiving.

**Language:** the site is in English. Kannada appears only at emotional moments (love lines, blessings, appreciation, and the daughter's letter), each with a small English meaning beneath it.

---

## 2. Tech stack

- **Vite** (vanilla JavaScript, no framework needed)
- **Three.js** for 3D scenes
- **GSAP + ScrollTrigger** for scroll-driven animation
- **Lenis** (optional) for smooth scrolling
- **canvas-confetti** or a custom particle system for fireworks and petals
- Fonts installed through npm (`@fontsource/...`) so the site works fully offline:
  - Headings: Cormorant Garamond or Playfair Display
  - Body: Poppins or Inter
  - **Kannada: Noto Sans Kannada** (and optionally Noto Serif Kannada for the letter)
- No backend, no database, no analytics, no trackers.

---

## 3. Folder structure

```
/src
  main.js
  content.js          <- ALL text, dates, names, captions, Kannada lines live here
  scenes/             <- one file per chapter
  effects/            <- sparkle cursor, fireworks, petals, stars
  audio.js
  styles.css
/public
  /photos             <- chapter1-1.webp, chapter2-1.webp ...
  /audio              <- song.mp3
index.html
```

**Rule:** I should be able to change every name, date, caption and photo only by editing `content.js` and replacing files in `/public`. No text may be hard-coded in scene files.

---

## 4. Content placeholders (content.js)

```js
export const content = {
  dadName: "[DAD NAME]",
  momName: "[MOM NAME]",
  anniversaryDate: "[DD Month YYYY]",
  loveStartYear: [YYYY],       // about 30 years ago
  marriageYear: [YYYY],        // 25 years ago
  chapters: [ /* see section 6 */ ]
};
```

Chapters have: `title`, `year`, `caption` (English, 1 to 3 sentences), `kannada` (optional line), `kannadaMeaning`, and `photos` (1 to 3 paths).

---

## 5. Global behaviour

### 5.1 Entry gate (first screen)
- Dark starry screen with a softly glowing gift box and the text:
  **ಅಮ್ಮ, ಅಪ್ಪ, ಇದು ನಿಮಗಾಗಿ** / "Amma, Appa, this is for you."
- A single large button: "Open". Tapping it unlocks audio (browsers block autoplay), starts the music with a fade-in, and begins the experience with a gift-opening animation.
- Loading progress shown as a golden heart filling up while assets load.

### 5.2 Music
- Plays only after the Open tap. Loops, fades in and out.
- Always-visible mute/unmute button.
- If the file is missing, the site must still work silently.
- Must work on iOS Safari and Android Chrome.

### 5.3 Sparkle cursor
- Golden sparkle trail following mouse or touch. Small, subtle, capped particle count.

### 5.4 Navigation
- Vertical scroll drives the journey, with a thin golden progress line showing the chapters.
- Small dots or a "chapter" label let them jump back.
- Keyboard: arrow keys and Page Up/Down work.

---

## 6. Chapters and scenes

1. **Prologue: two stars.** Two distant stars drift slowly toward each other across the night sky. Title: "30 Years. One Story."
2. **School days.** The stars meet and merge into one glowing heart. Floating framed photos drift gently in 3D. Sweet detail: "He was ten years older. Love did not mind." (editable)
   - Kannada: **ಸುಖದಲ್ಲೂ ದುಃಖದಲ್ಲೂ ನಿನ್ನ ಜೊತೆ** (With you in joy and in sorrow)
3. **College days.** Handwritten-style captions, polaroid-style photos swaying like a string of lights.
4. **Acceptance and marriage.** Both families agree. Petals fall, golden fireworks burst, the **25** counter appears.
   - Kannada: traditional mangalya verse, **ಮಾಂಗಲ್ಯಂ ತಂತುನಾನೇನ ಮಮ ಜೀವನಹೇತುನಾ | ಕಂಠೇ ಬಧ್ನಾಮಿ ಸುಭಗೇ ತ್ವಂ ಜೀವ ಶರದಃ ಶತಮ್ ॥** (I will confirm the exact family version before launch)
5. **Divine blessing (the "what the gods would say" scene).** Quiet scene with a glowing temple lamp (deepa), rising flower petals, and the blessing appearing line by line.
   - Kannada: **ದಂಪತಿಗಳಿಗೆ ದೇವರ ಆಶೀರ್ವಾದ ಸದಾ ಇರಲಿ** (May God's blessing always be with you both)
   - Deity or tradition: **[FAMILY DEITY / TRADITION: to be confirmed]**. Do not show any deity image until I provide one.
6. **Two little ones (2003 and 2006).** Baby and childhood photos, gentle floating stars and toys.
7. **The dream home.** A 3D house builds itself brick by brick as the user scrolls, then its windows light up warm gold.
   - Kannada: **ನೀವು ಕಟ್ಟಿದ್ದು ಮನೆಯನ್ನಷ್ಟೇ ಅಲ್ಲ, ಪ್ರೀತಿಯ ಲೋಕವನ್ನು** (You built not just a house, but a world of love)
8. **Sacrifices and education.** A quiet tribute to what they gave up so the children could learn and grow. Photos of school, graduation, achievements.
   - Kannada: **ನಿಮ್ಮ ತ್ಯಾಗಕ್ಕೆ ನಮ್ಮ ನಮನ** (Our salute to your sacrifice)
9. **Today.** A recent family photo. Live counters: **25 years of marriage, 30 years of love**, with the numbers counting up as it enters view.
   - Kannada: **ನೀವು ಒಬ್ಬರಿಗೊಬ್ಬರು ಆಸರೆಯಾಗಿ ನಿಂತಿದ್ದೀರಿ** (You stood as each other's support)
10. **From your daughter (the final letter).** A calm, near-empty scene so the words are the focus. The letter appears paragraph by paragraph as they scroll. Mostly Kannada with an English translation beneath each paragraph.
    - Content comes from my own words (I will provide it). It includes thanks for their sacrifices, an honest apology for the times I was rude, thanks for their patience, and a wish for the next 25 years.
11. **Finale.** Starry sky, both names glowing together, fireworks, and the Kannada lines:
    - **ನಿಮ್ಮ ಬಗ್ಗೆ ನೀವೇ ಹೆಮ್ಮೆ ಪಡಿ** (Be proud of yourselves)
    - **ನೂರು ವರ್ಷ ಸುಖವಾಗಿ ಬಾಳಿ** (Live happily for a hundred years)
    - Then a "Replay" button.

---

## 7. Kannada rules (important)

- Add `lang="kn"` on Kannada elements.
- **Render all Kannada as HTML text overlaid on the canvas. Never as Three.js text geometry or canvas text.** Many 3D text libraries break Kannada conjunct letters.
- Never apply `letter-spacing` or `text-transform` to Kannada text.
- Use generous line height (1.7 or more) so the script is not clipped.
- Bundle Noto Sans Kannada so it displays correctly even offline.
- Show a small English meaning in a lighter colour beneath each Kannada line.
- All Kannada lines are drafts. They must be easy to edit in `content.js`.

---

## 8. Performance and phones

- Cap `renderer.setPixelRatio` at 2. Use fewer particles on mobile and low-power devices.
- Convert photos to WebP, longest side about 1600 px, lazy load them, and show a loading screen.
- Target smooth motion on a mid-range Android phone.
- If WebGL fails, show a graceful 2D version (the same chapters as CSS-animated sections) instead of a blank screen.
- Respect `prefers-reduced-motion` with a gentler version.
- Responsive for portrait phones, landscape phones, laptops and TVs. Text must never overflow or hide behind the progress bar.

---

## 9. Privacy and the surprise

- Add `<meta name="robots" content="noindex, nofollow">`.
- No analytics, trackers or external requests beyond the site's own files.
- Optional soft gate: a simple "date of anniversary" input before the gift appears (editable, default off).
- Photos and audio stay out of any public repository.
- Final output must be buildable to a static folder (`npm run build`) that works offline from a local server and on private hosting.

---

## 10. Testing checklist

- Chrome, Safari (iPhone), Android Chrome, laptop, and TV screen cast
- Kannada text displays correctly everywhere
- Music starts after the tap and the mute button works
- Loading with slow internet
- Offline run from the built `dist` folder
- Full run-through time of about 4 to 6 minutes
- Record a screen video of the full experience as a backup

---

## 11. Milestones (build in this order)

1. Project setup, `content.js`, fonts, entry gate, music, loading screen.
2. Scroll system, progress line, sparkle cursor, and the Prologue and School chapters.
3. College, Marriage and Divine blessing scenes, with petals and fireworks.
4. Children, Dream home (self-building house), Sacrifices and Today with counters.
5. Daughter's letter scene and the Finale.
6. Mobile optimisation, WebGL fallback, privacy settings, build, and testing.

At the end of each milestone, show me a running preview and wait for my feedback before continuing.
