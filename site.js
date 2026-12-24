// Phone menu
const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.getElementById('site-nav');

if (menuToggle && siteNav) {
  const setMenu = (open) => {
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.textContent = open ? 'Close' : 'Menu';
    siteNav.classList.toggle('open', open);
  };

  menuToggle.addEventListener('click', () => {
    setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
  });
  siteNav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && siteNav.classList.contains('open')) {
      setMenu(false);
      menuToggle.focus();
    }
  });
}

// Contact form: opens the visitor's email app with the message filled in
const contactForm = document.getElementById('contact-form');

if (contactForm) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(contactForm);
    const subject = `${data.get('topic')}: ${data.get('name')}`;
    const body = `${data.get('message')}\n\n${data.get('name')}\n${data.get('email')}`.replace(/\r?\n/g, '\r\n');
    window.location.href = `mailto:psdeepn@outlook.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    document.getElementById('form-status').textContent =
      'Your message is ready in your email app. Press send there. If nothing opened, write to psdeepn@outlook.com.';
  });
}

// Project filters
const filterButtons = document.querySelectorAll('[data-filter]');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((other) => {
      const selected = other === button;
      other.classList.toggle('active', selected);
      other.setAttribute('aria-pressed', String(selected));
    });
    document.querySelectorAll('[data-cats]').forEach((card) => {
      card.hidden = filter !== 'all' && !card.dataset.cats.split(' ').includes(filter);
    });
  });
});
