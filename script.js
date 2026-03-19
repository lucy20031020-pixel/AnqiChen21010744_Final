const sections = [...document.querySelectorAll('.panel')];
const navLinks = [...document.querySelectorAll('.nav-dot')];
const progressBar = document.getElementById('progressBar');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const id = entry.target.id;
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
    });
  });
}, {
  threshold: 0.55,
});

sections.forEach((section) => sectionObserver.observe(section));

function updateProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  if (progressBar) {
    progressBar.style.width = `${percent}%`;
  }
}

const progressEvents = [
  ['scroll', window],
  ['resize', window],
  ['load', window],
  ['orientationchange', window],
  ['pageshow', window],
  ['hashchange', window],
  ['visibilitychange', document],
  ['focus', window],
];

progressEvents.forEach(([eventName, target]) => {
  target.addEventListener(eventName, updateProgress, { passive: true });
});

const panel3Table = document.querySelector('.panel3-table');
if (panel3Table) {
  panel3Table.dataset.variant = 'taxonomy-grid';
}

const panel4Gallery = document.querySelector('.panel4-gallery');
if (panel4Gallery) {
  panel4Gallery.dataset.count = panel4Gallery.querySelectorAll('img').length.toString();
  panel4Gallery.dataset.layout = 'stacked';
  panel4Gallery.dataset.size = '300px';
}

const panel2Gallery = document.querySelector('.panel2-gallery');
if (panel2Gallery) {
  panel2Gallery.dataset.size = '450px';
}
updateProgress();
