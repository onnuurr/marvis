const chatEl = document.getElementById('chat');
const formEl = document.getElementById('chat-form');
const inputEl = document.getElementById('chat-input');

function getSessionId() {
  let id = localStorage.getItem('marvis-session-id');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('marvis-session-id', id);
  }
  return id;
}

const sessionId = getSessionId();

function addBubble(text, role) {
  const bubble = document.createElement('div');
  bubble.className = `bubble ${role}`;
  bubble.textContent = text;
  chatEl.appendChild(bubble);
  chatEl.scrollTop = chatEl.scrollHeight;
  return bubble;
}

formEl.addEventListener('submit', async (event) => {
  event.preventDefault();
  const message = inputEl.value.trim();
  if (!message) return;

  addBubble(message, 'user');
  inputEl.value = '';
  inputEl.disabled = true;
  formEl.querySelector('button').disabled = true;

  const pending = addBubble('...', 'assistant');

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, message }),
    });
    const data = await res.json();

    if (!res.ok) {
      pending.remove();
      addBubble(data.error || 'Bilinmeyen bir hata olustu.', 'error');
    } else {
      pending.textContent = data.reply;
    }
  } catch (err) {
    pending.remove();
    addBubble('Sunucuya baglanilamadi.', 'error');
  } finally {
    inputEl.disabled = false;
    formEl.querySelector('button').disabled = false;
    inputEl.focus();
  }
});
