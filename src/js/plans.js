// Animações fade-up ao rolar
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.animationPlayState = 'running';
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.fade-up').forEach(el => {
  el.style.animationPlayState = 'paused';
  observer.observe(el);
});

// Interatividade dos botões de plano
document.querySelectorAll('.btn-full').forEach(btn => {
  btn.addEventListener('click', function() {
    const planTitle = this.closest('.plano-card').querySelector('h3').textContent;
    alert(`Você escolheu o Plano ${planTitle}! 🎉\n\nVocê será redirecionado para criar sua conta...`);
    window.location.href = 'pet-planet-app.html';
  });
});

// Suavidade no scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const href = this.getAttribute('href');
    if (href !== '#') {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  });
});
