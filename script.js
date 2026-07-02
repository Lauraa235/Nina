const totalPhotos = 133;

const photoExtensions = ['jpg', 'jpeg', 'png', 'webp'];

const photoBaseNames = Array.from({ length: totalPhotos }, (_, i) => {
  const n = i + 1;
  return `assets/photos/photo (${n})`;
});

const captions = [
  'The beginning of the memories.',
  'Tiny moments that became big memories.',
  'Proof that the best stories start early.',
  'A little chaos, a lot of love.',
  'The kind of photo that makes everyone smile.',
  'Growing up, one memory at a time.',
  'A moment from the family archive.',
  'This one deserves a permanent place here.',
  'Childhood magic, saved forever.',
  'Another chapter in the Nina story.'
];

let currentSlide = 0;
let playing = true;
let slideTimer;

function $(id) {
  return document.getElementById(id);
}

function setImageWithFallback(img, index, extIndex = 0) {
  if (!img) return;

  const safeIndex = ((index % totalPhotos) + totalPhotos) % totalPhotos;
  const ext = photoExtensions[extIndex];

  img.onerror = () => {
    if (extIndex < photoExtensions.length - 1) {
      setImageWithFallback(img, safeIndex, extIndex + 1);
    } else {
      img.onerror = null;

      // Final fallback if no real photo exists
      img.src = `assets/photos/photo (${safeIndex + 1}).svg`;
    }
  };

  img.src = `${photoBaseNames[safeIndex]}.${ext}`;
}

function initMainGallery() {
  const mainSlide = $('mainSlide');
  const slideNumber = $('slideNumber');
  const slideText = $('slideText');
  const photoGrid = $('photoGrid');
  const playPauseBtn = $('playPauseBtn');
  const lightbox = $('lightbox');
  const lightboxImg = $('lightboxImg');
  const lightboxCaption = $('lightboxCaption');

  if (!mainSlide || !photoGrid) return;

  function updateSlide(index) {
    currentSlide = (index + totalPhotos) % totalPhotos;
    setImageWithFallback(mainSlide, currentSlide);
    mainSlide.alt = `Memory photo ${currentSlide + 1}`;
    if (slideNumber) slideNumber.textContent = `${currentSlide + 1} / ${totalPhotos}`;
    if (slideText) slideText.textContent = captions[currentSlide % captions.length];
  }

  function startSlideshow() {
    clearInterval(slideTimer);
    slideTimer = setInterval(() => updateSlide(currentSlide + 1), 4200);
  }

  function pauseOrPlay() {
    playing = !playing;
    if (playPauseBtn) playPauseBtn.textContent = playing ? 'Pause slideshow' : 'Play slideshow';
    if (playing) startSlideshow();
    else clearInterval(slideTimer);
  }

  $('prevSlide')?.addEventListener('click', () => updateSlide(currentSlide - 1));
  $('nextSlide')?.addEventListener('click', () => updateSlide(currentSlide + 1));
  playPauseBtn?.addEventListener('click', pauseOrPlay);
  $('randomPhotoBtn')?.addEventListener('click', () => {
    const randomIndex = Math.floor(Math.random() * totalPhotos);
    updateSlide(randomIndex);
    throwConfetti(90);
  });

  photoGrid.innerHTML = '';

  for (let i = 0; i < totalPhotos; i++) {
    createThumbnailIfPhotoExists(i);
  }
  function createThumbnailIfPhotoExists(index) {
  let extIndex = 0;

  function tryNextExtension() {
    if (extIndex >= photoExtensions.length) {
      return; // no photo found, so no empty thumbnail is created
    }

    const ext = photoExtensions[extIndex];
    const src = `${photoBaseNames[index]}.${ext}`;
    const testImg = new Image();

    testImg.onload = () => {
      const button = document.createElement('button');
      button.className = 'thumb';
      button.setAttribute('aria-label', `Open memory photo ${index + 1}`);

      const img = document.createElement('img');
      img.src = src;
      img.alt = `Memory photo ${index + 1}`;

      button.appendChild(img);
      button.addEventListener('click', () => openLightbox(index));
      photoGrid.appendChild(button);
    };

    testImg.onerror = () => {
      extIndex++;
      tryNextExtension();
    };

    testImg.src = src;
  }

  tryNextExtension();
}

  function openLightbox(index) {
    if (!lightbox || !lightboxImg) return;
    setImageWithFallback(lightboxImg, index);
    if (lightboxCaption) lightboxCaption.textContent = `Memory ${index + 1} of ${totalPhotos}`;
    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
  }

  $('lightboxClose')?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  updateSlide(0);
  startSlideshow();
}

function initMenu() {
  document.querySelector('.menu-toggle')?.addEventListener('click', () => {
    document.querySelector('.nav-links')?.classList.toggle('open');
  });
}

function initFun() {
  const memoryIdeas = [
    'Nina is the kind of person who makes ordinary days feel special.',
    'A cousin like Nina is basically a built-in best memory maker.',
    '21 looks good on you, Nina.',
    'This year should be full of purple skies, soft days, and loud laughs.',
    'Some people grow up and lose their sparkle. Nina clearly did not.',
    'The best memories are the ones where everyone laughs before the photo is even taken.',
    'Nina deserves the kind of happiness that feels easy and stays long.'
  ];

  $('memoryBtn')?.addEventListener('click', () => {
    const text = memoryIdeas[Math.floor(Math.random() * memoryIdeas.length)];
    if ($('memoryText')) $('memoryText').textContent = text;
    throwConfetti(50);
  });

  document.querySelectorAll('.quiz-options button').forEach(button => {
    button.addEventListener('click', () => {
      const result = $('quizResult');
      if (!result) return;
      if (button.dataset.answer === 'correct') {
        result.textContent = 'Correct. Purple, obviously 💜';
        throwConfetti(80);
      } else {
        result.textContent = 'Nice try, but this page is proudly purple.';
      }
    });
  });

  $('partyModeBtn')?.addEventListener('click', () => {
    document.body.classList.toggle('party-glow');
    throwConfetti(180);
  });
}

// Confetti animation
const canvas = $('confettiCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;
let confettiPieces = [];

function resizeCanvas() {
  if (!canvas) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function throwConfetti(amount = 120) {
  if (!canvas) return;
  const colors = ['#b99be8', '#ffdce8', '#dff8ee', '#dcecff', '#fff8ed', '#7b5eb8'];
  for (let i = 0; i < amount; i++) {
    confettiPieces.push({
      x: Math.random() * canvas.width,
      y: -20,
      size: Math.random() * 8 + 4,
      speedY: Math.random() * 4 + 2,
      speedX: Math.random() * 4 - 2,
      rotation: Math.random() * 360,
      rotationSpeed: Math.random() * 8 - 4,
      color: colors[Math.floor(Math.random() * colors.length)]
    });
  }
}

$('confettiBtn')?.addEventListener('click', () => throwConfetti(160));

function animateConfetti() {
  if (!canvas || !ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  confettiPieces.forEach((piece, index) => {
    piece.y += piece.speedY;
    piece.x += piece.speedX;
    piece.rotation += piece.rotationSpeed;
    ctx.save();
    ctx.translate(piece.x, piece.y);
    ctx.rotate(piece.rotation * Math.PI / 180);
    ctx.fillStyle = piece.color;
    ctx.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * 0.6);
    ctx.restore();
    if (piece.y > canvas.height + 30) confettiPieces.splice(index, 1);
  });
  requestAnimationFrame(animateConfetti);
}
animateConfetti();
setTimeout(() => throwConfetti(220), 500);

function initScratchCard() {
  const scratchCanvas = $('scratchCanvas');
  if (!scratchCanvas) return;
  const scratchCtx = scratchCanvas.getContext('2d');
  let scratching = false;

  function setupScratchCard() {
    const rect = scratchCanvas.parentElement.getBoundingClientRect();
    scratchCanvas.width = rect.width;
    scratchCanvas.height = rect.height;
    scratchCtx.globalCompositeOperation = 'source-over';
    const gradient = scratchCtx.createLinearGradient(0, 0, scratchCanvas.width, scratchCanvas.height);
    gradient.addColorStop(0, '#b99be8');
    gradient.addColorStop(1, '#ffdce8');
    scratchCtx.fillStyle = gradient;
    scratchCtx.fillRect(0, 0, scratchCanvas.width, scratchCanvas.height);
    scratchCtx.fillStyle = 'rgba(255,255,255,.9)';
    scratchCtx.font = '700 18px Poppins';
    scratchCtx.textAlign = 'center';
    scratchCtx.fillText('Scratch here ✨', scratchCanvas.width / 2, scratchCanvas.height / 2);
    scratchCtx.globalCompositeOperation = 'destination-out';
  }

  function getScratchPosition(event) {
    const rect = scratchCanvas.getBoundingClientRect();
    const point = event.touches ? event.touches[0] : event;
    return { x: point.clientX - rect.left, y: point.clientY - rect.top };
  }

  function scratch(event) {
    if (!scratching) return;
    event.preventDefault();
    const { x, y } = getScratchPosition(event);
    scratchCtx.beginPath();
    scratchCtx.arc(x, y, 22, 0, Math.PI * 2);
    scratchCtx.fill();
  }

  scratchCanvas.addEventListener('mousedown', () => scratching = true);
  scratchCanvas.addEventListener('mouseup', () => scratching = false);
  scratchCanvas.addEventListener('mouseleave', () => scratching = false);
  scratchCanvas.addEventListener('mousemove', scratch);
  scratchCanvas.addEventListener('touchstart', () => scratching = true, { passive: true });
  scratchCanvas.addEventListener('touchend', () => scratching = false);
  scratchCanvas.addEventListener('touchmove', scratch, { passive: false });
  $('resetScratchBtn')?.addEventListener('click', setupScratchCard);
  window.addEventListener('resize', setupScratchCard);
  setupScratchCard();
}

function initVideoPage() {
  const ideas = [
    'Record one sentence from everyone: “My favourite thing about Nina is…”',
    'Make a 30-second childhood-to-now montage with soft music.',
    'Film a surprise countdown: 21 tiny wishes for Nina.',
    'Add one funny blooper clip. Do not make it too embarrassing.',
    'Use one video only for old family moments and another for current friends.'
  ];

  $('videoIdeaBtn')?.addEventListener('click', () => {
    if ($('videoIdeaText')) $('videoIdeaText').textContent = ideas[Math.floor(Math.random() * ideas.length)];
    throwConfetti(60);
  });

  $('copyScriptBtn')?.addEventListener('click', async () => {
    const script = 'Happy 21st birthday, Nina! My favourite memory with you is ________. I hope this year brings you ________. Love you!';
    try {
      await navigator.clipboard.writeText(script);
      if ($('copyResult')) $('copyResult').textContent = 'Copied.';
    } catch {
      if ($('copyResult')) $('copyResult').textContent = 'Copy failed. Select the text and copy it manually.';
    }
  });
}

initMenu();
initMainGallery();
initFun();
initScratchCard();
initVideoPage();
