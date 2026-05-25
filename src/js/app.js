// ── STATE ──
let currentUser = null;
let cadStep = 1;

// ── NAVIGATION ──
function navigate(page) {
  // Redireciona para a loja principal
  if (page === 'home') {
    window.location.href = 'pet-planet.html';
    return;
  }
  
  // Redireciona para suporte
  if (page === 'suporte') {
    window.location.href = 'pet-planet-suporte.html';
    return;
  }
  
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById('page-' + page);
  if (target) {
    target.classList.add('active');
    target.querySelectorAll('.fade-in').forEach(el => {
      el.style.animation = 'none';
      void el.offsetWidth;
      el.style.animation = '';
    });
  }
  // update nav
  const nb = document.getElementById('nav-btns');
  if (page === 'dashboard') {
    nb.innerHTML = `<div class="avatar-nav" onclick="showSection('perfil')" title="Meu perfil">${currentUser?.initials || 'U'}</div>`;
  } else {
    nb.innerHTML = `
      <button class="btn btn-ghost" onclick="navigate('cadastro')">Cadastre-se</button>
      <button class="btn btn-white" onclick="navigate('login')">Login</button>`;
  }
  window.scrollTo(0, 0);
}

// ── SIDEBAR SECTION ──
function showSection(id) {
  document.querySelectorAll('.dash-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const sec = document.getElementById('ds-' + id);
  const ni = document.getElementById('ni-' + id);
  if (sec) sec.classList.add('active');
  if (ni) ni.classList.add('active');
}

// ── LOGIN ──
function doLogin() {
  const email = document.getElementById('login-email').value.trim();
  const pass = document.getElementById('login-pass').value.trim();
  let ok = true;
  const fge = document.getElementById('fg-email-login');
  const fgp = document.getElementById('fg-pass-login');
  fge.classList.remove('has-error'); fgp.classList.remove('has-error');
  if (!email || !email.includes('@')) { fge.classList.add('has-error'); ok = false; }
  if (!pass) { fgp.classList.add('has-error'); ok = false; }
  if (!ok) return;
  currentUser = {
    name: 'Daniel Alonso', initials: 'DA',
    email: email, plan: 'Hottviller'
  };
  showToast('✅ Login realizado com sucesso!', 'success');
  setTimeout(() => navigate('dashboard'), 700);
}

// ── CADASTRO STEPS ──
function cadNext(step) {
  if (step === 1) {
    const u = document.getElementById('cad-user').value.trim();
    const e = document.getElementById('cad-email').value.trim();
    const s = document.getElementById('cad-senha').value.trim();
    const fgu = document.getElementById('fg-cu');
    const fge = document.getElementById('fg-ce');
    const fgs = document.getElementById('fg-cs');
    fgu.classList.remove('has-error'); fge.classList.remove('has-error'); fgs.classList.remove('has-error');
    let ok = true;
    if (!u) { fgu.classList.add('has-error'); ok = false; }
    if (!e || !e.includes('@')) { fge.classList.add('has-error'); ok = false; }
    if (!s) { fgs.classList.add('has-error'); ok = false; }
    if (!ok) return;
  }
  if (step === 2) {
    const n = document.getElementById('cad-nome').value.trim();
    const sb = document.getElementById('cad-sobr').value.trim();
    const t = document.getElementById('cad-tel').value.trim();
    let ok = true;
    document.getElementById('fg-cnome').classList.remove('has-error');
    document.getElementById('fg-csobr').classList.remove('has-error');
    document.getElementById('fg-ctel').classList.remove('has-error');
    if (!n) { document.getElementById('fg-cnome').classList.add('has-error'); ok = false; }
    if (!sb) { document.getElementById('fg-csobr').classList.add('has-error'); ok = false; }
    if (!t) { document.getElementById('fg-ctel').classList.add('has-error'); ok = false; }
    if (!ok) return;
  }
  document.getElementById('cad-step' + step).style.display = 'none';
  document.getElementById('cad-step' + (step+1)).style.display = 'block';
  cadStep = step + 1;
  updateSteps();
}

function cadBack(step) {
  document.getElementById('cad-step' + step).style.display = 'none';
  document.getElementById('cad-step' + (step-1)).style.display = 'block';
  cadStep = step - 1;
  updateSteps();
}

function updateSteps() {
  for (let i = 1; i <= 3; i++) {
    const num = document.getElementById('s' + i);
    if (i < cadStep) {
      num.className = 'step-num done';
      num.textContent = '✓';
    } else if (i === cadStep) {
      num.className = 'step-num active';
      num.textContent = i;
    } else {
      num.className = 'step-num';
      num.textContent = i;
    }
    const lbl = document.getElementById('sl' + i);
    if (lbl) lbl.className = i === cadStep ? 'step-label active' : 'step-label';
    const sep = document.getElementById('sep' + i);
    if (sep) sep.className = i < cadStep ? 'step-sep done' : 'step-sep';
  }
}

function doCadastro() {
  const name = document.getElementById('cad-nome').value.trim() || 'Usuário';
  const sobr = document.getElementById('cad-sobr').value.trim() || '';
  const email = document.getElementById('cad-email').value.trim();
  const initials = (name[0] + (sobr[0] || '')).toUpperCase();
  currentUser = {
    name: name + ' ' + sobr,
    initials,
    email,
    plan: 'Hottviller'
  };
  document.getElementById('sb-name').textContent = currentUser.name;
  document.getElementById('sb-email').textContent = email || 'usuario@email.com';
  document.getElementById('sb-avatar').textContent = initials;
  document.getElementById('greet-name').textContent = name;
  document.getElementById('profile-avatar').textContent = initials;
  showToast('🎉 Conta criada com sucesso!', 'success');
  setTimeout(() => navigate('dashboard'), 700);
}

// ── PASSWORD STRENGTH ──
function checkStrength(val) {
  const fill = document.getElementById('strength-fill');
  const label = document.getElementById('strength-label');
  let score = 0;
  if (val.length >= 8) score++;
  if (/[A-Z]/.test(val)) score++;
  if (/[0-9]/.test(val)) score++;
  if (/[^A-Za-z0-9]/.test(val)) score++;
  const map = [
    {w:'0%', bg:'#e5e7eb', txt:'Digite uma senha forte'},
    {w:'25%', bg:'#ef4444', txt:'Fraca'},
    {w:'50%', bg:'#f59e0b', txt:'Média'},
    {w:'75%', bg:'#3b82f6', txt:'Boa'},
    {w:'100%', bg:'#22c55e', txt:'Muito forte! 💪'},
  ];
  fill.style.width = map[score].w;
  fill.style.background = map[score].bg;
  label.textContent = map[score].txt;
}

// ── PHONE MASK ──
function maskPhone(el) {
  let v = el.value.replace(/\D/g,'');
  if (v.length <= 2) v = v.replace(/^(\d{0,2})/,'($1');
  else if (v.length <= 7) v = v.replace(/^(\d{2})(\d{0,5})/,'($1) $2');
  else v = v.replace(/^(\d{2})(\d{5})(\d{0,4})/,'($1) $2-$3');
  el.value = v;
}

// ── SAVE PROFILE ──
function saveProfile() {
  const nome = document.getElementById('pf-nome').value.trim();
  const sobr = document.getElementById('pf-sobr').value.trim();
  const email = document.getElementById('pf-email').value.trim();
  
  if (!nome || !sobr || !email) {
    showToast('⚠️ Por favor, preencha todos os campos obrigatórios!', 'warn');
    return;
  }
  
  if (!email.includes('@')) {
    showToast('⚠️ E-mail inválido!', 'warn');
    return;
  }
  
  const initials = (nome[0] + (sobr[0] || '')).toUpperCase();
  document.getElementById('sb-name').textContent = nome + ' ' + sobr;
  document.getElementById('sb-email').textContent = email;
  document.getElementById('sb-avatar').textContent = initials;
  document.getElementById('greet-name').textContent = nome;
  document.getElementById('profile-avatar').textContent = initials;
  if (currentUser) {
    currentUser.name = nome + ' ' + sobr;
    currentUser.initials = initials;
    currentUser.email = email;
  }
  showToast('✅ Perfil atualizado com sucesso!', 'success');
}

// ── LOGOUT ──
function doLogout() {
  currentUser = null;
  showToast('👋 Até logo!', '');
  setTimeout(() => navigate('login'), 600);
}

// ── TOAST ──
function showToast(msg, type) {
  const t = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  t.className = 'toast show' + (type ? ' ' + type : '');
  setTimeout(() => t.classList.remove('show'), 3000);
}

// Enter key on login
document.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const lp = document.getElementById('page-login');
    if (lp && lp.classList.contains('active')) doLogin();
  }
});

// Verificar hash da URL ao carregar a página
window.addEventListener('load', () => {
  const hash = window.location.hash.slice(1);
  if (hash === 'cadastro') {
    navigate('cadastro');
  }
});
