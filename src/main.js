/**
 * Entry Orchestrator for 3D Cosmic Magpie Bridge & Volumetric Heart
 * Interactive Storytelling, Audio Synthesis, Story Notes & 3D Polaroid Photo Capture
 */
import './style.css';
import { Engine } from './particles/Engine.js';
import { SoundSynth } from './audio/SoundSynth.js';
import { getRandomStory } from './data/stories.js';

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('canvas');
  if (!canvas) return;

  const engine = new Engine(canvas);
  const audio = new SoundSynth();

  // Mode Tabs & Action Buttons
  const tabBtns = document.querySelectorAll('.tab-btn');
  const textInput = document.getElementById('text-input');
  const updateTextBtn = document.getElementById('update-text-btn');
  const randomStoryBtn = document.getElementById('random-story-btn');
  const tourBtn = document.getElementById('tour-btn');
  const gameBtn = document.getElementById('game-btn');
  const musicBtn = document.getElementById('music-btn');
  const flightHud = document.getElementById('flight-hud');
  const gameHud = document.getElementById('game-hud');
  const hudProgressBar = document.getElementById('hud-progress-bar');
  const hudStatus = document.getElementById('hud-status');

  // Polaroid Photo Upload Controls
  const polaroidUploadBtn = document.getElementById('polaroid-upload-btn');
  const polaroidFileInput = document.getElementById('polaroid-file-input');
  const polaroidBadge = document.getElementById('polaroid-badge');
  const removePolaroidBtn = document.getElementById('remove-polaroid-btn');

  // Modals & Triggers
  const openWishBtn = document.getElementById('open-wish-btn');
  const wishModal = document.getElementById('wish-modal');
  const wishModalTitle = document.getElementById('wish-modal-title');
  const wishModalDesc = document.getElementById('wish-modal-desc');
  const wishContentLabel = document.getElementById('wish-content-label');
  const closeWishBtn = document.getElementById('close-wish-btn');
  const submitWishBtn = document.getElementById('submit-wish-btn');
  const wishNameInput = document.getElementById('wish-name-input');
  const wishInput = document.getElementById('wish-input');
  const wishCardsContainer = document.getElementById('wish-cards-container');

  const storyModal = document.getElementById('story-modal');
  const closeStoryBtn = document.getElementById('close-story-btn');
  const storyTag = document.getElementById('story-tag');
  const storyIcon = document.getElementById('story-icon');
  const storyTitle = document.getElementById('story-title');
  const storyQuote = document.getElementById('story-quote');
  const storyContent = document.getElementById('story-content');
  const storyWishTrigger = document.getElementById('story-wish-trigger');

  const memoryOrbBtn = document.getElementById('memory-orb-btn');
  const orbCountBadge = document.getElementById('orb-count-badge');
  const archiveModal = document.getElementById('archive-modal');
  const closeArchiveBtn = document.getElementById('close-archive-btn');
  const archiveListContainer = document.getElementById('archive-list-container');

  // Application State
  let activeStoryContext = null;
  let currentWishType = 'pure_wish';
  let noteStoryTitle = '';
  const archivedWishes = [];
  const MAX_VISIBLE_CARDS = 3; // 右侧最多保留 3 张卡片，第 4 张自动挤入拾光宝阁

  // Audio Activation on first user gesture
  const initAudioOnFirstGesture = () => {
    audio.init();
    window.removeEventListener('pointerdown', initAudioOnFirstGesture);
    window.removeEventListener('keydown', initAudioOnFirstGesture);
  };
  window.addEventListener('pointerdown', initAudioOnFirstGesture);
  window.addEventListener('keydown', initAudioOnFirstGesture);

  if (musicBtn) {
    musicBtn.addEventListener('click', () => {
      const isPlaying = audio.toggle();
      musicBtn.classList.toggle('active', isPlaying);
      const icon = musicBtn.querySelector('.music-icon');
      const text = musicBtn.querySelector('.music-text');
      if (icon) icon.textContent = isPlaying ? '⏸️' : '🎵';
      if (text) text.textContent = isPlaying ? '暂停天籁' : '播放天籁';
    });
  }

  // Polaroid Photo Upload Handler
  const handlePolaroidUpload = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      engine.setPolaroidPhoto(dataUrl, 'Forever Love · 七夕');
      if (polaroidBadge) polaroidBadge.style.display = 'flex';
      audio.playChime();

      // Switch to Reunion mode automatically so user sees the 3D Polaroid with the crystal heart
      tabBtns.forEach((b) => b.classList.remove('active'));
      const reunionBtn = document.querySelector('.tab-btn[data-mode="reunion"]');
      if (reunionBtn) reunionBtn.classList.add('active');
      engine.applyFormation('reunion');
    };
    reader.readAsDataURL(file);
  };

  if (polaroidUploadBtn && polaroidFileInput) {
    polaroidUploadBtn.addEventListener('click', () => {
      polaroidFileInput.click();
    });

    polaroidFileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) {
        handlePolaroidUpload(e.target.files[0]);
      }
    });
  }

  if (removePolaroidBtn) {
    removePolaroidBtn.addEventListener('click', () => {
      engine.removePolaroidPhoto();
      if (polaroidBadge) polaroidBadge.style.display = 'none';
      if (polaroidFileInput) polaroidFileInput.value = '';
      audio.playSpark(1.2);
    });
  }

  // Drag and Drop Photo onto Window
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('drop', (e) => {
    e.preventDefault();
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
      handlePolaroidUpload(e.dataTransfer.files[0]);
    }
  });

  engine.onSparkCallback = (pan) => {
    audio.playSpark(pan);
  };

  let hasUsedFlightKeys = false;

  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (['w', 's', 'a', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      if (flightHud) {
        flightHud.style.display = 'none';
        hasUsedFlightKeys = true;
      }
    }
  });

  engine.onFlightKeyCallback = () => {
    if (flightHud) flightHud.style.display = 'none';
    audio.playWhoosh();
  };

  // Formation Switching
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-mode');
      tabBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      if (engine.isGameModeActive && mode !== 'bridge') {
        engine.toggleGameMode();
        if (gameBtn) gameBtn.classList.remove('active');
        if (gameHud) gameHud.classList.remove('active');
      }

      if (mode === 'galaxy' && engine.isAutoTourActive && !hasUsedFlightKeys) {
        if (flightHud) flightHud.style.display = 'block';
      } else {
        if (flightHud) flightHud.style.display = 'none';
      }

      engine.applyFormation(mode);
      audio.playChime();
    });
  });

  // Custom Calligraphy Text
  const updateCustomText = () => {
    if (!textInput) return;
    const text = textInput.value.trim();
    if (!text) return;
    tabBtns.forEach((b) => b.classList.remove('active'));
    document.querySelector('.tab-btn[data-mode="text"]')?.classList.add('active');
    engine.applyFormation('text', text);
    audio.playChime();
  };

  if (updateTextBtn) updateTextBtn.addEventListener('click', updateCustomText);
  if (textInput) {
    textInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') updateCustomText();
    });
  }

  // Auto Tour / 3D Orbit Flight
  if (tourBtn) {
    tourBtn.addEventListener('click', () => {
      const isTour = engine.toggleAutoTour();
      tourBtn.classList.toggle('active', isTour);
      tourBtn.innerHTML = isTour ? '<span class="btn-icon">🛸</span> <span class="btn-text">退出漫游</span>' : '<span class="btn-icon">🎥</span> <span class="btn-text">星空漫游</span>';

      if (isTour && engine.currentMode === 'galaxy' && !hasUsedFlightKeys) {
        if (flightHud) flightHud.style.display = 'block';
      } else {
        if (flightHud) flightHud.style.display = 'none';
      }

      audio.playChime();
    });
  }

  // Magpie Bridge Game Mode
  if (gameBtn) {
    gameBtn.addEventListener('click', () => {
      const isActive = engine.toggleGameMode();
      gameBtn.classList.toggle('active', isActive);
      gameBtn.innerHTML = isActive ? '<span class="btn-icon">🕊️</span> <span class="btn-text">结束筑桥</span>' : '<span class="btn-icon">🕊️</span> <span class="btn-text">喜鹊筑桥小游戏</span>';

      if (isActive) {
        if (gameHud) gameHud.classList.add('active');
        if (hudProgressBar) hudProgressBar.style.width = '0%';
        if (hudStatus) hudStatus.textContent = '点击星空召唤喜鹊搭桥：0 / 20 只';

        tabBtns.forEach((b) => b.classList.remove('active'));
        document.querySelector('.tab-btn[data-mode="bridge"]')?.classList.add('active');
        audio.playChime();
      } else {
        if (gameHud) gameHud.classList.remove('active');
      }
    });
  }

  engine.onGameProgressCallback = (current, target) => {
    audio.playMagpieChirp();
    const percent = Math.min(100, Math.round((current / target) * 100));
    if (hudProgressBar) hudProgressBar.style.width = `${percent}%`;

    const textEl = document.createElement('div');
    textEl.className = 'floating-magpie-text';
    textEl.textContent = `+1 喜鹊 🕊️`;
    textEl.style.left = `${Math.random() * (window.innerWidth - 200) + 100}px`;
    textEl.style.top = `${Math.random() * (window.innerHeight - 300) + 150}px`;
    document.body.appendChild(textEl);
    setTimeout(() => textEl.remove(), 900);

    if (hudStatus) {
      if (current >= target) {
        hudStatus.textContent = '✨ 鹊桥已成！牛郎织女双人相会！';
        audio.playChime();
      } else {
        hudStatus.textContent = `喜鹊群聚筑桥中：${current} / ${target} 只`;
      }
    }
  };

  // Story System: Display Modal
  const displayStoryModal = (story) => {
    if (!story || !storyModal) return;
    activeStoryContext = story;
    if (storyTag) storyTag.textContent = story.type;
    if (storyIcon) storyIcon.textContent = story.icon;
    if (storyTitle) storyTitle.textContent = `《${story.title}》`;
    if (storyQuote) storyQuote.textContent = `“${story.quote}”`;
    if (storyContent) storyContent.textContent = story.narrative;

    storyModal.style.display = 'flex';
    storyModal.classList.add('active');
    audio.playChime();
  };

  engine.onStoryClickCallback = (story) => {
    displayStoryModal(story);
  };

  if (randomStoryBtn) {
    randomStoryBtn.addEventListener('click', () => {
      const randomStory = getRandomStory();
      displayStoryModal(randomStory);
    });
  }

  if (closeStoryBtn && storyModal) {
    closeStoryBtn.addEventListener('click', () => {
      storyModal.classList.remove('active');
      storyModal.style.display = 'none';
    });
  }

  // 入口 1：左下角的“许下七夕星愿”（纯用户自己的星愿，展示到右侧时不带故事名头）
  if (openWishBtn && wishModal) {
    openWishBtn.addEventListener('click', () => {
      currentWishType = 'pure_wish';
      noteStoryTitle = '';
      if (wishModalTitle) wishModalTitle.textContent = '✨ 七夕星语 · 许愿池';
      if (wishModalDesc) wishModalDesc.textContent = '写下你的七夕祝福或心愿，它将化作千颗黄金流星飞入银河星海！';
      if (wishContentLabel) wishContentLabel.textContent = '您的七夕心愿';
      if (wishInput) wishInput.placeholder = '愿执子之手，与子偕老；愿所求皆如愿...';
      
      wishModal.style.display = 'flex';
      wishModal.classList.add('active');
    });
  }

  // 入口 2：故事模态框里的“感悟札记”（必须包含该故事的名头，作为爱情札记/感悟）
  if (storyWishTrigger && wishModal) {
    storyWishTrigger.addEventListener('click', () => {
      currentWishType = 'story_note';
      noteStoryTitle = activeStoryContext ? activeStoryContext.title : '爱情传说';
      if (storyModal) {
        storyModal.classList.remove('active');
        storyModal.style.display = 'none';
      }

      if (wishModalTitle) wishModalTitle.textContent = '📜 爱情札记 · 感悟星愿';
      if (wishModalDesc) wishModalDesc.textContent = `为《${noteStoryTitle}》写下您的浪漫感悟或札记，化作星光长存于银河！`;
      if (wishContentLabel) wishContentLabel.textContent = `读《${noteStoryTitle}》有感 / 寄语`;
      if (wishInput) wishInput.placeholder = '写下你对这段爱情的触动、祈愿与感悟...';

      wishModal.style.display = 'flex';
      wishModal.classList.add('active');
    });
  }

  if (closeWishBtn && wishModal) {
    closeWishBtn.addEventListener('click', () => {
      wishModal.classList.remove('active');
      wishModal.style.display = 'none';
    });
  }

  // 核心投递：瞬时关闭中央弹窗（零模糊残留），生成金色飞行卡片自中央起飞滑翔至右上角入列！
  if (submitWishBtn && wishModal) {
    submitWishBtn.addEventListener('click', () => {
      const name = (wishNameInput && wishNameInput.value.trim()) || (currentWishType === 'story_note' ? '感悟星人' : '匿名的星愿人');
      const content = (wishInput && wishInput.value.trim()) || (currentWishType === 'story_note' ? '愿天下有情人终成眷属。' : '愿执子之手，与子偕老；愿所求皆如愿。');
      const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      // 1. 瞬间关闭全屏模态框（彻底消除任何模糊遮罩与 GPU 锁）
      wishModal.classList.remove('active');
      wishModal.style.display = 'none';
      if (wishInput) wishInput.value = '';

      // 2. 播放投递音效与 3D WebGL 流星雨
      audio.playSpark(2.0);
      try {
        if (engine && typeof engine.addWishParticle === 'function') {
          engine.addWishParticle(content);
        }
      } catch (e) {
        console.warn('Particle trigger:', e);
      }

      // 3. 创建在屏幕中央起飞、飞渡到右上角的实体流光卡片
      const flyCard = document.createElement('div');
      flyCard.className = 'transit-fly-card glassmorphism';

      if (currentWishType === 'story_note') {
        flyCard.innerHTML = `
          <div class="wish-pill-badge story-note-pill">📜 读《${noteStoryTitle}》感悟 · ${timestamp}</div>
          <div class="wish-user-name">✨ ${name} 的感悟札记</div>
          <div class="wish-content-text">“${content}”</div>
        `;
      } else {
        flyCard.innerHTML = `
          <div class="wish-pill-badge">✨ 七夕星愿 · ${timestamp}</div>
          <div class="wish-user-name">✨ ${name}</div>
          <div class="wish-content-text">“${content}”</div>
        `;
      }

      document.body.appendChild(flyCard);

      // 4. 飞行 500ms 到达右上角后无缝替换为持久卡片
      setTimeout(() => {
        if (flyCard.parentNode) {
          flyCard.parentNode.removeChild(flyCard);
        }

        audio.playChime();

        if (wishCardsContainer) {
          const card = document.createElement('div');
          card.className = 'wish-item-card glassmorphism';
          card.dataset.type = currentWishType;
          card.dataset.story = noteStoryTitle;
          card.dataset.name = name;
          card.dataset.content = content;
          card.dataset.time = timestamp;

          if (currentWishType === 'story_note') {
            card.innerHTML = `
              <div class="wish-pill-badge story-note-pill">📜 读《${noteStoryTitle}》感悟 · ${timestamp}</div>
              <div class="wish-user-name">✨ ${name} 的感悟札记</div>
              <div class="wish-content-text">“${content}”</div>
            `;
          } else {
            card.innerHTML = `
              <div class="wish-pill-badge">✨ 七夕星愿 · ${timestamp}</div>
              <div class="wish-user-name">✨ ${name}</div>
              <div class="wish-content-text">“${content}”</div>
            `;
          }

          wishCardsContainer.prepend(card);

          // 5. 超过 3 张时，最早/最旧的卡片自动缩入拾光宝阁
          if (wishCardsContainer.children.length > MAX_VISIBLE_CARDS) {
            const bottomCard = wishCardsContainer.lastElementChild;
            
            const archivedItem = {
              type: bottomCard.dataset.type || 'pure_wish',
              story: bottomCard.dataset.story || '',
              name: bottomCard.dataset.name || '匿名的星愿人',
              content: bottomCard.dataset.content || '',
              time: bottomCard.dataset.time || ''
            };

            bottomCard.classList.add('squeezing-out-to-orb');

            setTimeout(() => {
              if (bottomCard.parentNode === wishCardsContainer) {
                wishCardsContainer.removeChild(bottomCard);
              }

              archivedWishes.unshift(archivedItem);
              if (orbCountBadge) orbCountBadge.textContent = archivedWishes.length;

              if (memoryOrbBtn) {
                memoryOrbBtn.classList.remove('pulse');
                void memoryOrbBtn.offsetWidth;
                memoryOrbBtn.classList.add('pulse');
              }
              audio.playOrbChime();
            }, 650);
          }
        }
      }, 500);
    });
  }

  // Memory Orb Click: Open Archive Gallery Modal
  if (memoryOrbBtn && archiveModal) {
    memoryOrbBtn.addEventListener('click', () => {
      renderArchiveList();
      archiveModal.style.display = 'flex';
      archiveModal.classList.add('active');
      audio.playSpark(1.4);
    });
  }

  if (closeArchiveBtn && archiveModal) {
    closeArchiveBtn.addEventListener('click', () => {
      archiveModal.classList.remove('active');
      archiveModal.style.display = 'none';
    });
  }

  const renderArchiveList = () => {
    if (!archiveListContainer) return;
    if (archivedWishes.length === 0) {
      archiveListContainer.innerHTML = `
        <div class="empty-archive">暂无被收纳的星愿，右侧卡片满 3 张后被挤出的卡片将汇聚于此。</div>
      `;
      return;
    }

    archiveListContainer.innerHTML = '';
    archivedWishes.forEach((item) => {
      const el = document.createElement('div');
      el.className = 'archive-item-card glassmorphism';

      if (item.type === 'story_note') {
        el.innerHTML = `
          <div class="wish-pill-badge story-note-pill">📜 读《${item.story}》感悟 · ${item.time}</div>
          <div class="wish-user-name">✨ ${item.name}</div>
          <div class="wish-content-text">“${item.content}”</div>
        `;
      } else {
        el.innerHTML = `
          <div class="wish-pill-badge">✨ 七夕星愿 · ${item.time}</div>
          <div class="wish-user-name">✨ ${item.name}</div>
          <div class="wish-content-text">“${item.content}”</div>
        `;
      }

      archiveListContainer.appendChild(el);
    });
  };
});
