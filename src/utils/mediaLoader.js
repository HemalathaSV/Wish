import { mountSpatialPhotoStage } from '../components/spatialPhotoStage.js';

/**
 * Safe media path resolution and 3D spatial photo stage builder.
 * Handles spaces in filenames, missing files, and hides empty/failed slots cleanly
 * with zero broken image boxes or layout jumps.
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
 * Renders a 3D spatial photo stage right after a milestone's story beat.
 * Supports single or multiple photos from content.js and cleanly hides any empty or failed slot.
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

  const cards = validPaths.map((rawPath, index) => {
    const figure = document.createElement('figure');
    figure.className = 'milestone-photo-card';

    const inner = document.createElement('div');
    inner.className = 'photo-card-3d-inner';

    const img = document.createElement('img');
    img.loading = 'lazy';
    img.decoding = 'async';
    img.alt = `${altPrefix} ${validPaths.length > 1 ? index + 1 : ''}`.trim();

    const glint = document.createElement('span');
    glint.className = 'photo-card-glint';
    glint.setAttribute('aria-hidden', 'true');

    inner.appendChild(img);
    inner.appendChild(glint);
    figure.appendChild(inner);
    return { figure, img, rawPath };
  });

  const stageApi = mountSpatialPhotoStage(
    containerEl,
    cards.map((c) => c.figure),
    { label }
  );

  if (stageApi) {
    containerEl._spatialStage = stageApi;
  }

  cards.forEach(({ figure, img, rawPath }) => {
    loadImageSafe(img, rawPath, {
      onLoaded: () => {
        figure.classList.add('is-loaded');
      },
      onError: () => {
        if (stageApi) {
          stageApi.removeCard(figure);
        } else {
          figure.remove();
        }
      }
    });
  });

  return stageApi;
}
