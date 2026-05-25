// ── FAQ TOGGLE ──
function toggleFaq(el) {
  const item = el.closest('.faq-item');
  const wasOpen = item.classList.contains('open');
  document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
  if (!wasOpen) item.classList.add('open');
}

// ── FAQ TABS ──
function showTab(cat) {
  document.querySelectorAll('.faq-tab').forEach(t => t.classList.remove('active'));
  const items = document.querySelectorAll('.faq-item');
  let any = false;
  items.forEach(item => {
    const ic = item.dataset.cat;
    const show = cat === 'todos' || ic === cat;
    item.style.display = show ? '' : 'none';
    if (show) any = true;
  });
  document.getElementById('faq-empty').style.display = any ? 'none' : 'block';
  // mark active tab
  document.querySelectorAll('.faq-tab').forEach(t => {
    if (t.textContent.toLowerCase().includes(cat === 'todos' ? 'todos' : cat.slice(0,4))) {
      t.classList.add('active');
    }
  });
  // fallback: mark first "Todos" if nothing matched
  if (cat === 'todos') document.querySelector('.faq-tab').classList.add('active');
}

// ── FAQ SEARCH ──
function filterFaq(q) {
  q = q.toLowerCase().trim();
  const items = document.querySelectorAll('.faq-item');
  let any = false;
  items.forEach(item => {
    const text = item.textContent.toLowerCase();
    const match = !q || text.includes(q);
    item.style.display = match ? '' : 'none';
    if (match) any = true;
  });
  document.getElementById('faq-empty').style.display = any ? 'none' : 'block';
  // reset tab highlight
  document.querySelectorAll('.faq-tab').forEach(t => t.classList.remove('active'));
  document.querySelector('.faq-tab').classList.add('active');
}

function setSearch(val) {
  document.getElementById('search-input').value = val;
  filterFaq(val);
  document.getElementById('faq-list').scrollIntoView({behavior:'smooth',block:'start'});
}

// ── PRIORITY SELECT ──
function selectPri(el, type) {
  document.querySelectorAll('.pri-opt').forEach(o => o.classList.remove('selected','low','med','high'));
  el.classList.add('selected', type);
}

// ── TICKET SUBMIT ──
function submitTicket() {
  showToast('🎉 Chamado enviado! Responderemos em até 4h.', 'success');
}

// ── HELPFUL ──
function helpful(useful) {
  showToast(useful ? '👍 Obrigado pelo feedback!' : '📝 Vamos melhorar essa resposta!');
}

// ── CHAT ──
let chatOpen = false;
const botResponses = {
  'rastrear': ['📦 Para rastrear seu pedido, acesse "Minha conta" → "Meus pedidos" ou me informe o número do pedido!', 'Qual é o número do seu pedido?'],
  'plano': ['⭐ Sobre planos, você pode fazer upgrade, downgrade ou cancelar a qualquer momento em "Minha conta" → "Meu Plano". Posso ajudar com algo específico?'],
  'devolu': ['↩️ Trocas e devoluções são aceitas em até 30 dias. O frete de retorno é por nossa conta! Quer que eu abra um chamado para você?'],
  'atendente': ['🧑‍💼 Transferindo para um atendente humano... Um momento, por favor! ⏳', 'Você está na fila. Tempo estimado de espera: 2 minutos.'],
  'frete': ['🚚 Todos os planos incluem frete grátis! Em capitais o prazo é de 1–3 dias úteis.'],
  'brinde': ['🎁 Brindes são enviados mensalmente junto ao primeiro pedido do mês. Você ainda não recebeu o brinde de maio?'],
  'default': ['Entendi! Vou registrar isso para um de nossos atendentes. Eles responderão em breve! 😊', 'Enquanto isso, você pode verificar nossa central de ajuda para dúvidas comuns.']
};

function toggleChat() {
  chatOpen = !chatOpen;
  const box = document.getElementById('chat-box');
  const fab = document.getElementById('chat-fab');
  if (chatOpen) {
    box.classList.add('open');
    fab.innerHTML = '✕';
    fab.querySelector && (fab.textContent = '✕');
    fab.style.fontSize = '1.2rem';
    document.querySelector('.notif-dot') && document.querySelector('.chat-fab .notif-dot')?.remove();
  } else {
    box.classList.remove('open');
    fab.textContent = '💬';
    fab.style.fontSize = '1.5rem';
  }
}

function scrollToChat() {
  if (!chatOpen) toggleChat();
  document.getElementById('chat-box').scrollIntoView({behavior:'smooth',block:'end'});
}

function addMsg(text, type, delay = 0) {
  setTimeout(() => {
    const msgs = document.getElementById('chat-msgs');
    const div = document.createElement('div');
    div.className = 'msg ' + type;
    const now = new Date();
    div.innerHTML = `<div class="msg-bubble">${text}</div><div class="msg-time">${now.getHours()}:${String(now.getMinutes()).padStart(2,'0')}</div>`;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
  }, delay);
}

function addTyping() {
  const msgs = document.getElementById('chat-msgs');
  const div = document.createElement('div');
  div.className = 'msg bot'; div.id = 'typing-indicator';
  div.innerHTML = '<div class="msg-bubble" style="color:var(--light);">digitando...</div>';
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

function removeTyping() {
  const el = document.getElementById('typing-indicator');
  if (el) el.remove();
}

function quickReply(text) {
  document.getElementById('chat-quick').style.display = 'none';
  addMsg(text, 'user');
  getBotResponse(text);
}

function sendMsg() {
  const inp = document.getElementById('chat-input');
  const text = inp.value.trim();
  if (!text) return;
  addMsg(text, 'user');
  inp.value = '';
  getBotResponse(text);
}

function getBotResponse(text) {
  const lower = text.toLowerCase();
  let responses = botResponses.default;
  for (const [key, res] of Object.entries(botResponses)) {
    if (lower.includes(key)) { responses = res; break; }
  }
  addTyping();
  responses.forEach((r, i) => {
    setTimeout(() => {
      removeTyping();
      addMsg(r, 'bot');
      if (i < responses.length - 1) addTyping();
    }, 1000 + i * 1200);
  });
}

// ── TOAST ──
function showToast(msg, type = '') {
  const t = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  t.className = 'toast show' + (type ? ' ' + type : '');
  setTimeout(() => t.classList.remove('show'), 3500);
}

// ── SCROLL ANIMATIONS ──
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.style.animationPlayState = 'running'; observer.unobserve(e.target); } });
}, { threshold: 0.1 });
document.querySelectorAll('.fade-up').forEach(el => {
  el.style.animationPlayState = 'paused';
  observer.observe(el);
});
