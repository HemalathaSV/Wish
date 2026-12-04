/**
 * Safe media path resolution and clean responsive milestone photo renderer.
 * Handles spaces in filenames, filters out empty (`""`) paths, hides failed
 * images cleanly without broken boxes or layout jumps, and renders simple
 * uncropped photo frames with zero overlays.
 */
export function resolveAssetUrl(path) {
  if (!path || typeof path !== 'string') return '';
  try {
    const rel = path.startsWith('/') ? `.${path}` : path;
    return encodeURI(decodeURI(rel));
  } catch {
    return path;
  }
}

export function loadImageSafe(imgEl, rawPath, { onLoaded, onError } = {}) {
  const url = resolveAssetUrl(rawPath);
  if (!url || !imgEl) {
    if (typeof onError === 'function') onError();
    return;
  }

  let settled = false;
  const finishLoad = () => {
    if (settled) return;
    settled = true;
    if (imgEl.naturalWidth > 0) {
      if (typeof onLoaded === 'function') onLoaded(url);
    } else if (typeof onError === 'function') {
      onError();
    }
  };

  const finishError = () => {
    if (settled) return;
    settled = true;
    if (typeof onError === 'function') onError();
  };

  imgEl.addEventListener('load', finishLoad, { once: true });
  imgEl.addEventListener('error', finishError, { once: true });

  try {
    imgEl.src = url;
    if (imgEl.complete) {
      if (imgEl.naturalWidth > 0) finishLoad();
      else finishError();
    }
  } catch {
    finishError();
  }
}

/**
 * Renders milestone photo slot(s) cleanly in a simple responsive grid.
 * Hides empty (`src: ""`) or failed-to-load images cleanly with no layout gaps.
 */
export function renderMilestonePhotos(containerEl, photos = [], { altPrefix = 'Family memory', label = 'Memories' } = {}) {
  if (!containerEl) return null;
  containerEl.innerHTML = '';

  const validPaths = Array.isArray(photos)
    ? photos.filter((p) => typeof p === 'string' && p.trim().length > 0)
    : [];

  if (validPaths.length === 0) {
    containerEl.classList.add('is-hidden');
    return null;
  }

  containerEl.classList.remove('is-hidden');

  const grid = document.createElement('div');
  grid.className = validPaths.length === 1 ? 'milestone-photo-grid is-single' : 'milestone-photo-grid is-multi';
  grid.setAttribute('role', 'region');
  grid.setAttribute('aria-label', label);

  const activeCards = new Set();

  const items = validPaths.map((rawPath, index) => {
    const figure = document.createElement('figure');
    figure.className = 'milestone-photo-card';

    const frame = document.createElement('div');
    frame.className = 'milestone-photo-frame';

    const img = document.createElement('img');
    img.loading = 'lazy';
    img.decoding = 'async';
    img.alt = `${altPrefix} ${validPaths.length > 1 ? index + 1 : ''}`.trim();

    frame.appendChild(img);
    figure.appendChild(frame);
    grid.appendChild(figure);
    activeCards.add(figure);

    return { figure, img, rawPath };
  });

  containerEl.appendChild(grid);

  items.forEach(({ figure, img, rawPath }) => {
    loadImageSafe(img, rawPath, {
      onLoaded: () => {
        figure.classList.add('is-loaded');
      },
      onError: () => {
        activeCards.delete(figure);
        figure.remove();

        if (activeCards.size === 0) {
          grid.remove();
          containerEl.classList.add('is-hidden');
        } else if (activeCards.size === 1) {
          grid.classList.remove('is-multi');
          grid.classList.add('is-single');
        }
      }
    });
  });

  return grid;
}
