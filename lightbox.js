const modal = document.getElementById('imageModal');
  const modalImage = document.getElementById('modalImage');
  const modalCaption = document.getElementById('modalCaption');
  const modalOverlay = document.querySelector('.modal-overlay');
  const modalClose = document.getElementById('modalClose');
  let lastFocused = null;

  function openModal(imageUrl, caption, copyright) {
    modalImage.src = imageUrl;

    modalCaption.textContent = caption;
    const copyrightEl = document.getElementById('modalCopyright');
    if (copyright) {
      copyrightEl.textContent = copyright;
      copyrightEl.style.display = 'block';
    } else {
      copyrightEl.textContent = '';
      copyrightEl.style.display = 'none';
    }
    if (!isOpen()) {
      lastFocused = document.activeElement;
      modal.classList.add('active');
      document.documentElement.classList.add('modal-open');
      modalClose.focus({preventScroll: true});
    }
  }

  function isOpen() {
    return modal.classList.contains('active');
  }

  function closeModal() {
    if (!isOpen()) return;
    modal.classList.remove('active');
    document.documentElement.classList.remove('modal-open');
    if (lastFocused) lastFocused.focus({preventScroll: true});
  }

  modalOverlay.addEventListener('click', closeModal);
  modalClose.addEventListener('click', closeModal);

  document.addEventListener('keydown', (e) => {
    if (!isOpen()) return;
    if (e.key === 'Escape') closeModal();
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); showImage(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); showImage(1); }
  });

  // Deslizar con un dedo. Se ignora si hay dos dedos o si la página está ampliada
  let touchStart = null;
  modal.addEventListener('touchstart', (e) => {
    const zoomed = window.visualViewport && window.visualViewport.scale > 1.05;
    touchStart = (e.touches.length === 1 && !zoomed)
      ? {x: e.touches[0].clientX, y: e.touches[0].clientY} : null;
  }, {passive: true});
  modal.addEventListener('touchcancel', () => { touchStart = null; });
  modal.addEventListener('touchend', (e) => {
    if (!touchStart) return;
    const dx = e.changedTouches[0].clientX - touchStart.x;
    const dy = e.changedTouches[0].clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) showImage(dx < 0 ? 1 : -1);
  });

  function getImgUrl(el) {
    const img = el.querySelector('img');
    return img ? img.getAttribute('src') : (el.dataset.bg || null);
  }

  // Navigation functionality
  let allImageElements = [];
  let currentImageIndex = -1;

  function collectAllImages() {
    allImageElements = [];
    // Collect work images
    document.querySelectorAll('.work-img').forEach(img => {
      allImageElements.push({type: 'work', element: img});
    });
    // Collect installation images
    document.querySelectorAll('.install-img').forEach(img => {
      allImageElements.push({type: 'install', element: img});
    });
  }

  function openModalForElement(imgElement) {
    collectAllImages();
    currentImageIndex = allImageElements.findIndex(item => item.element === imgElement);
    updateNavButtons();

    if (imgElement.classList.contains('work-img')) {
      const url = getImgUrl(imgElement);
      if (url) {
        const work = imgElement.closest('.work');
        const meta = work.querySelector('.work-meta');
        const artist = meta.querySelector('.artist').textContent.trim();
        const title = meta.querySelector('.title-line').textContent.trim();
        const medium = meta.querySelector('.medium').textContent.trim();
        const dims = meta.querySelector('.dims').textContent.trim();
        const caption = `${artist}\n${title}\n${medium}\n${dims}`;
        const copyright = work.getAttribute('data-copyright');
        openModal(url, caption, copyright);
      }
    } else if (imgElement.classList.contains('install-img')) {
      const url = getImgUrl(imgElement);
      if (url) {
        const installItem = imgElement.closest('.install-item');
        const caption = installItem.querySelector('.cap').textContent.trim();
        const copyright = installItem.getAttribute('data-copyright');
        openModal(url, caption, copyright);
      }
    }
  }

  function updateNavButtons() {
    const prevBtn = document.getElementById('modalPrev');
    const nextBtn = document.getElementById('modalNext');

    if (currentImageIndex <= 0) {
      prevBtn.classList.add('disabled');
    } else {
      prevBtn.classList.remove('disabled');
    }

    if (currentImageIndex >= allImageElements.length - 1) {
      nextBtn.classList.add('disabled');
    } else {
      nextBtn.classList.remove('disabled');
    }
  }

  function showImage(step) {
    const target = allImageElements[currentImageIndex + step];
    if (target) openModalForElement(target.element);
  }

  // Descarga la foto anterior y la siguiente para que el cambio sea inmediato
  function preloadNeighbours() {
    [1, -1].forEach(step => {
      const item = allImageElements[currentImageIndex + step];
      const url = item && getImgUrl(item.element);
      if (url) new Image().src = url;
    });
  }
  modalImage.addEventListener('load', () => { if (isOpen()) preloadNeighbours(); });

  document.getElementById('modalPrev').addEventListener('click', () => showImage(-1));
  document.getElementById('modalNext').addEventListener('click', () => showImage(1));

  // Update click handlers to use new navigation system
  document.querySelectorAll('.work-img').forEach(img => {
    img.style.cursor = 'pointer';
    img.addEventListener('click', function(e) {
      e.stopPropagation();
      openModalForElement(this);
    });
  });

  document.querySelectorAll('.install-img').forEach(img => {
    img.style.cursor = 'pointer';
    img.addEventListener('click', function(e) {
      e.stopPropagation();
      openModalForElement(this);
    });
  });
