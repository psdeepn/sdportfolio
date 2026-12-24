const TOTAL_FRAMES = 300;
const images = [];
const canvas = document.getElementById('animation-canvas');
const ctx = canvas.getContext('2d');

let targetFrame = 0;
let currentFrame = 0;
const LERP_FACTOR = 0.12; // Controls scroll momentum / inertia smoothness

// Resize canvas to match screen resolution and device pixel ratio
function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  render();
}

window.addEventListener('resize', resizeCanvas);

// Image frame filename generator
function getFrameUrl(index) {
  const frameNum = String(index + 1).padStart(3, '0');
  return `Images/ezgif-frame-${frameNum}.jpg`;
}

// Load frames in the background, coarse to fine, so the page is usable at once
// and scrolling works before every frame has arrived.
function getLoadOrder() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return [0];

  const lightweight = window.innerWidth <= 768 || (navigator.connection && navigator.connection.saveData);
  const finestStep = lightweight ? 4 : 1;
  const order = new Set([0]);
  for (const step of [32, 16, 8, 4, 2, 1]) {
    if (step < finestStep) break;
    for (let i = 0; i < TOTAL_FRAMES; i += step) order.add(i);
  }
  return [...order];
}

function loadFrames() {
  const queue = getLoadOrder();

  const loadNext = () => {
    if (queue.length === 0) return;
    const index = queue.shift();
    const img = new Image();
    img.onload = () => {
      images[index] = img;
      render();
      loadNext();
    };
    img.onerror = loadNext;
    img.src = getFrameUrl(index);
  };

  for (let i = 0; i < 6; i++) loadNext();
}

// Closest frame that has finished loading
function getNearestImage(index) {
  for (let offset = 0; offset < TOTAL_FRAMES; offset++) {
    const img = images[index - offset] || images[index + offset];
    if (img) return img;
  }
  return null;
}

// Draw specified frame onto canvas with full-bleed cover scaling
function renderFrame(index) {
  const frameIndex = Math.min(TOTAL_FRAMES - 1, Math.max(0, Math.round(index)));
  const img = getNearestImage(frameIndex);
  if (!img) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;
  const imgWidth = img.width;
  const imgHeight = img.height;

  // Cover aspect ratio mode (fills viewport completely without black bars)
  const ratio = Math.max(canvasWidth / imgWidth, canvasHeight / imgHeight);
  const drawWidth = imgWidth * ratio;
  const drawHeight = imgHeight * ratio;

  const offsetX = (canvasWidth - drawWidth) / 2;
  const offsetY = (canvasHeight - drawHeight) / 2;

  ctx.drawImage(img, 0, 0, imgWidth, imgHeight, offsetX, offsetY, drawWidth, drawHeight);
}

// Map scroll position to target frame index (0 to 299)
// The animation sequence ends cleanly right at the footer
function updateTargetFrame() {
  const footer = document.querySelector('.site-footer');
  const canvasContainer = document.querySelector('.canvas-container');
  let maxScroll;

  if (footer) {
    // Animation completes cleanly right as we approach the footer
    maxScroll = footer.offsetTop - window.innerHeight;

    // Cut/fade out canvas animation when arriving at the footer
    if (canvasContainer) {
      if (window.scrollY >= maxScroll - 10) {
        canvasContainer.style.opacity = '0';
      } else {
        canvasContainer.style.opacity = '1';
      }
    }
  } else {
    maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  }

  if (maxScroll <= 0) return;

  const scrollFraction = Math.min(1, Math.max(0, window.scrollY / maxScroll));
  targetFrame = scrollFraction * (TOTAL_FRAMES - 1);
}

window.addEventListener('scroll', updateTargetFrame, { passive: true });

// Continuous RAF linear interpolation loop
function animLoop() {
  const diff = targetFrame - currentFrame;
  if (Math.abs(diff) > 0.001) {
    currentFrame += diff * LERP_FACTOR;
    renderFrame(currentFrame);
  } else if (currentFrame !== targetFrame) {
    currentFrame = targetFrame;
    renderFrame(currentFrame);
  }

  requestAnimationFrame(animLoop);
}

function render() {
  renderFrame(currentFrame);
}

resizeCanvas();
updateTargetFrame();
loadFrames();
requestAnimationFrame(animLoop);
