// Cinova — Interactive Script
// Segmented control switcher, FAQ accordions, scroll-spy navigation, and mobile drawer

document.addEventListener('DOMContentLoaded', () => {
  // Mobile drawer toggle
  const mobileMenuToggle = document.getElementById('mobileMenuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (mobileMenuToggle && mobileDrawer) {
    mobileMenuToggle.addEventListener('click', () => {
      mobileDrawer.classList.toggle('active');
    });

    document.querySelectorAll('.mobile-drawer-link').forEach(link => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('active');
      });
    });

    // Close drawer with Escape key
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('active')) {
        mobileDrawer.classList.remove('active');
      }
    });
  }

  // Smooth scroll for internal links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });

  // Scroll-spy active navigation state
  const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
  const observedSections = navLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (observedSections.length > 0 && 'IntersectionObserver' in window) {
    const spyObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id = '#' + entry.target.id;
            navLinks.forEach(link => {
              link.classList.toggle('active', link.getAttribute('href') === id);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    observedSections.forEach(section => spyObserver.observe(section));
  }
});

// Segmented control tab switcher
function switchTab(tabKey) {
  const buttons = document.querySelectorAll('.segmented-option');
  buttons.forEach(btn => {
    btn.classList.remove('active');
    btn.setAttribute('aria-selected', 'false');
  });

  const activeBtn = document.getElementById('tab-' + tabKey);
  if (activeBtn) {
    activeBtn.classList.add('active');
    activeBtn.setAttribute('aria-selected', 'true');
  }

  const panels = document.querySelectorAll('.tab-panel');
  panels.forEach(panel => panel.classList.remove('active'));

  const activePanel = document.getElementById('panel-' + tabKey);
  if (activePanel) {
    activePanel.classList.add('active');
  }
}

// FAQ Accordion toggle
function toggleFaq(rowElement) {
  const isOpen = rowElement.classList.contains('open');

  document.querySelectorAll('.faq-row').forEach(row => {
    row.classList.remove('open');
  });

  if (!isOpen) {
    rowElement.classList.add('open');
  }
}
