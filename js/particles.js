/**
 * particles.js — DOM-based falling leaf particle system
 * Website Undangan Rimba Kalimantan
 *
 * Requirements: 4.1
 */

// Three distinct inline SVG leaf shapes used as fallback
const LEAF_SVGS = [
  // Leaf shape 1: broad tropical leaf
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="100%" height="100%">
    <path d="M20 2 C10 8, 2 18, 4 30 C6 38, 14 40, 20 38 C26 40, 34 38, 36 30 C38 18, 30 8, 20 2 Z"
      fill="#2D6A4F" opacity="0.85"/>
    <line x1="20" y1="4" x2="20" y2="36" stroke="#1B4332" stroke-width="1.2" opacity="0.6"/>
    <line x1="20" y1="14" x2="10" y2="22" stroke="#1B4332" stroke-width="0.8" opacity="0.5"/>
    <line x1="20" y1="14" x2="30" y2="22" stroke="#1B4332" stroke-width="0.8" opacity="0.5"/>
    <line x1="20" y1="22" x2="8" y2="28" stroke="#1B4332" stroke-width="0.8" opacity="0.5"/>
    <line x1="20" y1="22" x2="32" y2="28" stroke="#1B4332" stroke-width="0.8" opacity="0.5"/>
  </svg>`,

  // Leaf shape 2: elongated narrow leaf
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="100%" height="100%">
    <path d="M20 1 C14 6, 8 14, 10 24 C12 34, 18 40, 20 39 C22 40, 28 34, 30 24 C32 14, 26 6, 20 1 Z"
      fill="#40916C" opacity="0.85"/>
    <line x1="20" y1="3" x2="20" y2="37" stroke="#1B4332" stroke-width="1.2" opacity="0.6"/>
    <line x1="20" y1="12" x2="13" y2="18" stroke="#1B4332" stroke-width="0.7" opacity="0.5"/>
    <line x1="20" y1="12" x2="27" y2="18" stroke="#1B4332" stroke-width="0.7" opacity="0.5"/>
    <line x1="20" y1="20" x2="12" y2="26" stroke="#1B4332" stroke-width="0.7" opacity="0.5"/>
    <line x1="20" y1="20" x2="28" y2="26" stroke="#1B4332" stroke-width="0.7" opacity="0.5"/>
    <line x1="20" y1="28" x2="15" y2="33" stroke="#1B4332" stroke-width="0.7" opacity="0.5"/>
    <line x1="20" y1="28" x2="25" y2="33" stroke="#1B4332" stroke-width="0.7" opacity="0.5"/>
  </svg>`,

  // Leaf shape 3: asymmetric jungle leaf
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="100%" height="100%">
    <path d="M22 2 C30 4, 38 12, 36 24 C34 34, 26 40, 20 38 C14 36, 6 28, 8 18 C10 8, 16 1, 22 2 Z"
      fill="#52B788" opacity="0.85"/>
    <line x1="22" y1="4" x2="16" y2="36" stroke="#1B4332" stroke-width="1.2" opacity="0.6"/>
    <line x1="20" y1="12" x2="30" y2="16" stroke="#1B4332" stroke-width="0.8" opacity="0.5"/>
    <line x1="19" y1="20" x2="32" y2="22" stroke="#1B4332" stroke-width="0.8" opacity="0.5"/>
    <line x1="18" y1="28" x2="28" y2="32" stroke="#1B4332" stroke-width="0.8" opacity="0.5"/>
    <line x1="20" y1="12" x2="12" y2="18" stroke="#1B4332" stroke-width="0.7" opacity="0.4"/>
    <line x1="19" y1="20" x2="11" y2="24" stroke="#1B4332" stroke-width="0.7" opacity="0.4"/>
  </svg>`,
];

/**
 * Default options for the particle system
 */
const DEFAULT_OPTIONS = {
  count: 30,
  speed: { min: 3, max: 8 },
  size: { min: 15, max: 40 },
  images: ['leaf1.svg', 'leaf2.svg', 'leaf3.svg'],
  wind: 0.3,
};

// Internal state
let _container = null;
let _options = { ...DEFAULT_OPTIONS };
let _activeParticles = 0;
let _intervalId = null;
let _running = false;

/**
 * Returns a random float between min (inclusive) and max (exclusive)
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

/**
 * Returns a random integer between min and max (inclusive)
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function randomIntBetween(min, max) {
  return Math.floor(randomBetween(min, max + 1));
}

/**
 * Creates a single leaf particle element and appends it to the container.
 * The particle removes itself from the DOM after its animation ends.
 */
function createParticle() {
  if (!_container || !_running) return;
  if (_activeParticles >= _options.count) return;

  const size = randomBetween(_options.size.min, _options.size.max);
  const speed = randomBetween(_options.speed.min, _options.speed.max);
  const startX = randomBetween(0, 100); // percentage of container width
  const delay = randomBetween(0, 0.5);  // small stagger delay in seconds
  const leafIndex = randomIntBetween(0, LEAF_SVGS.length - 1);

  // Wind factor shifts the horizontal start position slightly
  const windOffset = (_options.wind * randomBetween(-30, 30));

  const particle = document.createElement('div');
  particle.className = 'leaf-particle';

  // Position and size
  particle.style.width = `${size}px`;
  particle.style.height = `${size}px`;
  particle.style.left = `calc(${startX}% + ${windOffset}px)`;
  particle.style.top = '0';

  // Animation timing
  particle.style.animationDuration = `${speed}s`;
  particle.style.animationDelay = `${delay}s`;

  // Use inline SVG as the leaf visual (always visible, no external asset needed)
  particle.innerHTML = LEAF_SVGS[leafIndex];

  _activeParticles++;

  // Remove from DOM when animation finishes
  particle.addEventListener('animationend', () => {
    if (particle.parentNode) {
      particle.parentNode.removeChild(particle);
    }
    _activeParticles = Math.max(0, _activeParticles - 1);
  }, { once: true });

  _container.appendChild(particle);
}

/**
 * Schedules the next particle creation with a random interval (500–800ms).
 */
function scheduleNext() {
  if (!_running) return;
  const interval = randomIntBetween(500, 800);
  _intervalId = setTimeout(() => {
    createParticle();
    scheduleNext();
  }, interval);
}

/**
 * Initialize the particle system.
 * @param {HTMLElement} container - The DOM element to append particles to.
 * @param {object} [options] - Configuration options (merged with defaults).
 */
function init(container, options = {}) {
  // Clean up any previous state
  destroy();

  _container = container;
  _options = {
    ...DEFAULT_OPTIONS,
    ...options,
    speed: { ...DEFAULT_OPTIONS.speed, ...(options.speed || {}) },
    size: { ...DEFAULT_OPTIONS.size, ...(options.size || {}) },
  };
  _activeParticles = 0;
  _running = false;
}

/**
 * Start creating particles periodically.
 */
function start() {
  if (!_container) return;
  if (_running) return; // already running
  _running = true;
  scheduleNext();
}

/**
 * Stop creating new particles.
 * Existing particles will finish their animation and remove themselves.
 */
function stop() {
  _running = false;
  if (_intervalId !== null) {
    clearTimeout(_intervalId);
    _intervalId = null;
  }
}

/**
 * Stop and remove all particles from the DOM immediately.
 */
function destroy() {
  stop();

  if (_container) {
    const particles = _container.querySelectorAll('.leaf-particle');
    particles.forEach((p) => {
      if (p.parentNode) {
        p.parentNode.removeChild(p);
      }
    });
  }

  _container = null;
  _activeParticles = 0;
}

export const ParticleSystem = { init, start, stop, destroy };
