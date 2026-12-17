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

// Live Movie Showcase on Main Homepage (Horor Indonesia + Film Populer Dunia)
document.addEventListener('DOMContentLoaded', () => {
  const indoGrid = document.getElementById('homeIndonesianHorrorGrid');
  const globalGrid = document.getElementById('homeGlobalMoviesGrid');
  if (!indoGrid && !globalGrid) return;

  const indoMovies = [
    {id: 'tt11013610', name: 'KKN di Desa Penari', year: '2022', tag: 'Horor ID'},
    {id: 'tt7076834', name: 'Pengabdi Setan', year: '2017', tag: 'Horor ID'},
    {id: 'tt16915972', name: 'Pengabdi Setan 2', year: '2022', tag: 'Horor ID'},
    {id: 'tt27004148', name: 'Siksa Kubur', year: '2024', tag: 'Horor ID'},
    {id: 'tt23136186', name: 'Sewu Dino', year: '2023', tag: 'Horor ID'},
    {id: 'tt9000302', name: 'Perempuan Tanah Jahanam', year: '2019', tag: 'Horor ID'},
    {id: 'tt28763074', name: 'Badarawuhi di Desa Penari', year: '2024', tag: 'Horor ID'},
    {id: 'tt18436986', name: 'Qodrat', year: '2022', tag: 'Horor ID'},
    {id: 'tt30750109', name: 'Pemandi Jenazah', year: '2024', tag: 'Horor ID'},
    {id: 'tt10562872', name: 'Ratu Ilmu Hitam', year: '2019', tag: 'Horor ID'},
    {id: 'tt11509184', name: 'Waktu Maghrib', year: '2023', tag: 'Horor ID'},
    {id: 'tt28856462', name: 'Agak Laen', year: '2024', tag: 'Film ID'},
    {id: 'tt1899353', name: 'The Raid', year: '2011', tag: 'Aksi ID'},
    {id: 'tt2265171', name: 'The Raid 2', year: '2014', tag: 'Aksi ID'},
    {id: 'tt13484872', name: 'Mencuri Raden Saleh', year: '2022', tag: 'Film ID'},
    {id: 'tt27490380', name: '13 Bom di Jakarta', year: '2023', tag: 'Aksi ID'},
    {id: 'tt16358384', name: 'Ngeri-Ngeri Sedap', year: '2022', tag: 'Film ID'},
    {id: 'tt28630624', name: 'The Shadow Strays', year: '2024', tag: 'Aksi ID'},
  ];

  const renderShowcaseCard = item => {
    const poster =
      item.poster || `https://images.metahub.space/poster/small/${item.id}/img`;
    const href = `watch.html?imdb=${encodeURIComponent(item.id)}&type=${
      item.type || 'movie'
    }&title=${encodeURIComponent(item.name)}`;
    return `
      <a href="${href}" style="display:flex;flex-direction:column;background:#14141b;border:1px solid rgba(255,255,255,0.08);border-radius:14px;overflow:hidden;text-decoration:none;color:#f5f5f7;transition:transform 0.18s ease;">
        <div style="position:relative;aspect-ratio:2/3;background:#1c1c26;overflow:hidden;">
          <img loading="lazy" src="${poster}" alt="${item.name}" style="width:100%;height:100%;object-fit:cover;display:block;" onerror="this.src='https://placehold.jp/24/1c1c26/ffffff/300x450.png?text=Cinova'" />
          ${
            item.tag
              ? `<span style="position:absolute;top:7px;left:7px;background:rgba(229,9,20,0.88);color:#fff;font-size:10px;font-weight:700;padding:2px 7px;border-radius:6px;">${item.tag}</span>`
              : ''
          }
        </div>
        <div style="padding:9px 10px;">
          <div style="font-size:13px;font-weight:600;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${item.name}</div>
          <div style="font-size:11.5px;color:#9ca3af;margin-top:3px;">${item.year || ''}</div>
        </div>
      </a>
    `;
  };

  if (indoGrid) {
    indoGrid.innerHTML = indoMovies.map(renderShowcaseCard).join('');
  }

  if (globalGrid) {
    fetch('https://v3-cinemeta.strem.io/catalog/movie/top.json')
      .then(r => r.json())
      .then(data => {
        const list = (data.metas || [])
          .filter(m => m.id && m.id.startsWith('tt'))
          .slice(0, 30)
          .map(m => ({
            id: m.id,
            name: m.name,
            year: m.releaseInfo || '',
            poster: m.poster,
            tag: m.imdbRating ? `★ ${m.imdbRating}` : 'HD',
          }));
        globalGrid.innerHTML = list.map(renderShowcaseCard).join('');
      })
      .catch(() => {});
  }
});
