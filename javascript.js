const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');
const themeToggle = document.getElementById('theme-toggle');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
const currentTheme = localStorage.getItem('theme');

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  themeToggle.textContent = theme === 'light' ? '🌙' : '☀️';
  localStorage.setItem('theme', theme);
}

if (currentTheme) {
  setTheme(currentTheme);
} else {
  setTheme(prefersDark ? 'dark' : 'light');
}

navToggle.addEventListener('click', () => {
  const expanded = navToggle.getAttribute('aria-expanded') === 'true';
  navToggle.setAttribute('aria-expanded', String(!expanded));
  navMenu.classList.toggle('open');
});

themeToggle.addEventListener('click', () => {
  const nextTheme = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  setTheme(nextTheme);
});

const revealItems = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.2 }
);

revealItems.forEach((item) => revealObserver.observe(item));

const form = document.getElementById('contact-form');
if (form) {
  const statusEl = form.querySelector('.form-status');

  const setFormStatus = (message, isError = false) => {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.classList.toggle('error', isError);
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const submitButton = form.querySelector('button[type="submit"]');
    const name = form.querySelector('input[name="name"]').value.trim();
    const email = form.querySelector('input[name="email"]').value.trim();
    const message = form.querySelector('textarea[name="message"]').value.trim();
    const recipient = form.dataset.recipient || 'jairusomwenga1@gmail.com';

    if (!name || !email || !message) {
      setFormStatus('Please fill in all fields before sending your message.', true);
      return;
    }

    submitButton.textContent = 'Sending...';
    submitButton.disabled = true;
    setFormStatus('');

    try {
      const formData = new FormData(form);
      formData.set('_subject', `Portfolio message from ${name}`);
      formData.set('_captcha', 'false');
      formData.set('_template', 'table');

      const response = await fetch(form.action, {
        method: form.method.toUpperCase(),
        headers: { Accept: 'application/json' },
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Submission failed with status ${response.status}`);
      }

      form.reset();
      setFormStatus(`Thanks, ${name}! Your message has been sent to ${recipient}.`);
    } catch (error) {
      console.error('Contact form error:', error);
      setFormStatus(`Unable to send your message right now. Please email ${recipient} directly.`, true);
    } finally {
      submitButton.textContent = 'Send message';
      submitButton.disabled = false;
    }
  });
}