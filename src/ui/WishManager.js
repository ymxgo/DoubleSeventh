/**
 * Wish Manager for Qixi Wish Lanterns & Floating Wish Cards
 */
export class WishManager {
  constructor(engine) {
    this.engine = engine;
    this.wishes = this.loadWishes();

    this.modal = document.getElementById('wish-modal');
    this.openBtn = document.getElementById('open-wish-btn');
    this.closeBtn = document.getElementById('close-wish-btn');
    this.submitBtn = document.getElementById('submit-wish-btn');
    this.input = document.getElementById('wish-input');
    this.nameInput = document.getElementById('wish-name-input');
    this.container = document.getElementById('wish-cards-container');

    this.init();
  }

  init() {
    if (!this.modal) return;

    this.openBtn?.addEventListener('click', () => this.openModal());
    this.closeBtn?.addEventListener('click', () => this.closeModal());
    this.submitBtn?.addEventListener('click', () => this.submitWish());

    // Close modal on background click
    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) this.closeModal();
    });

    this.renderWishCards();
  }

  openModal() {
    this.modal.classList.add('active');
    this.input.focus();
  }

  closeModal() {
    this.modal.classList.remove('active');
    this.input.value = '';
  }

  loadWishes() {
    const saved = localStorage.getItem('qixi_wishes');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.warn("Failed to load wishes", e);
      }
    }
    // Default preset Romantic Qixi Wishes
    return [
      { name: '织女星语', text: '愿纤云弄巧，两情长久，与你共赏繁星浩瀚。', date: '2026-08-16' },
      { name: '银河归客', text: '金风玉露一相逢，便胜却人间无数。', date: '2026-08-16' },
      { name: '星空追光者', text: '愿所念皆所愿，所愿皆所得，七夕快乐！', date: '2026-08-16' }
    ];
  }

  saveWishes() {
    localStorage.setItem('qixi_wishes', JSON.stringify(this.wishes));
  }

  submitWish() {
    const text = this.input.value.trim();
    const name = this.nameInput.value.trim() || '匿名的星愿人';

    if (!text) {
      this.input.style.borderColor = '#ff4d4d';
      setTimeout(() => (this.input.style.borderColor = ''), 1500);
      return;
    }

    const newWish = {
      name,
      text,
      date: new Date().toISOString().split('T')[0]
    };

    this.wishes.unshift(newWish);
    if (this.wishes.length > 20) this.wishes.pop(); // Keep recent 20

    this.saveWishes();
    this.renderWishCards();
    this.closeModal();

    // Trigger golden wish particle burst animation in Canvas Engine
    this.engine.addWishParticle(text);
    this.engine.applyFormation('text', text.length <= 8 ? text : '七夕许愿成功');
  }

  renderWishCards() {
    if (!this.container) return;
    this.container.innerHTML = '';

    // Take top 3 wishes for floating displays
    this.wishes.slice(0, 3).forEach((wish, idx) => {
      const card = document.createElement('div');
      card.className = 'wish-card glassmorphism';
      card.style.animationDelay = `${idx * 0.4}s`;

      card.innerHTML = `
        <div class="wish-header">
          <span class="wish-author">✨ ${wish.name}</span>
          <span class="wish-date">${wish.date}</span>
        </div>
        <div class="wish-text">“${wish.text}”</div>
      `;

      this.container.appendChild(card);
    });
  }
}
