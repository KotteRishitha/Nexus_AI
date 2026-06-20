/**
 * Nexus AI — Chat JavaScript
 * Handles all chat interactions, session management, and UI
 */

let currentSessionId = null;
let isLoading = false;

// ============ INIT ============
document.addEventListener('DOMContentLoaded', () => {
  initTextareaAutoResize();
  initKeyboardShortcuts();
  initSidebar();

  // Check if there's a topic from dashboard
  const topic = sessionStorage.getItem('nexus_topic');
  if (topic) {
    sessionStorage.removeItem('nexus_topic');
    document.getElementById('messageInput').value = topic;
    sendMessage();
  }

  // Reload session list from server
  loadSessionList();
});

// ============ TEXTAREA AUTO-RESIZE ============
function initTextareaAutoResize() {
  const textarea = document.getElementById('messageInput');
  textarea.addEventListener('input', () => {
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 160) + 'px';
  });
}

// ============ KEYBOARD SHORTCUTS ============
function initKeyboardShortcuts() {
  document.getElementById('messageInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading) sendMessage();
    }
  });
}

// ============ SIDEBAR ============
function initSidebar() {
  const mobileSidebarBtn = document.getElementById('mobileSidebarBtn');
  const sidebarToggle = document.getElementById('sidebarToggle');

  if (mobileSidebarBtn) {
    mobileSidebarBtn.addEventListener('click', () => {
      document.getElementById('chatSidebar').classList.toggle('sidebar-open');
    });
  }

  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', () => {
      document.getElementById('chatSidebar').classList.toggle('sidebar-open');
    });
  }

  // Close sidebar when clicking outside on mobile
  document.addEventListener('click', (e) => {
    const sidebar = document.getElementById('chatSidebar');
    if (window.innerWidth <= 768 &&
        !sidebar.contains(e.target) &&
        !document.getElementById('mobileSidebarBtn')?.contains(e.target)) {
      sidebar.classList.remove('sidebar-open');
    }
  });

  // New Chat button
  document.getElementById('newChatBtn')?.addEventListener('click', startNewChat);

  // Session item clicks
  document.getElementById('sessionList')?.addEventListener('click', (e) => {
    const sessionItem = e.target.closest('.session-item');
    const deleteBtn = e.target.closest('.session-delete');

    if (deleteBtn) {
      e.stopPropagation();
      const sessionId = deleteBtn.dataset.sessionId;
      deleteSession(sessionId);
      return;
    }

    if (sessionItem) {
      const sessionId = sessionItem.dataset.sessionId;
      loadSession(sessionId);
    }
  });
}

// ============ SEND MESSAGE ============
async function sendMessage() {
  const input = document.getElementById('messageInput');
  const message = input.value.trim();

  if (!message || isLoading) return;

  setLoading(true);
  hideError();

  // Hide welcome screen if visible
  const welcomeScreen = document.getElementById('welcomeScreen');
  if (welcomeScreen) welcomeScreen.style.display = 'none';

  // Add user message to UI
  appendMessage('user', message);
  input.value = '';
  input.style.height = 'auto';

  // Show typing indicator
  const typingId = showTypingIndicator();

  try {
    const response = await fetch('/chat/api/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: message,
        session_id: currentSessionId
      })
    });

    const data = await response.json();

    removeTypingIndicator(typingId);

    if (data.success) {
      currentSessionId = data.session_id;
      appendMessage('assistant', data.response);

      // Update session list
      updateSessionInSidebar(data.session_id, data.session_title);
    } else {
      showError(data.error || 'Failed to get response. Please try again.');
    }

  } catch (err) {
    removeTypingIndicator(typingId);
    showError('Network error. Please check your connection and try again.');
    console.error('Chat error:', err);
  }

  setLoading(false);
}

// ============ APPEND MESSAGE ============
function appendMessage(role, content) {
  const messagesArea = document.getElementById('messagesArea');
  const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  const wrapper = document.createElement('div');
  wrapper.className = `message-wrapper ${role === 'user' ? 'user-message' : 'ai-message'}`;

  const avatarHTML = role === 'user'
    ? `<div class="msg-avatar user-avatar"><i class="fa-solid fa-user"></i></div>`
    : `<div class="msg-avatar ai-avatar"><i class="fa-solid fa-hexagon-nodes"></i></div>`;

  const bubbleClass = role === 'user' ? 'user-bubble' : 'ai-bubble';
  const formattedContent = role === 'assistant' ? formatMarkdown(content) : escapeHTML(content);

  wrapper.innerHTML = `
    ${avatarHTML}
    <div class="msg-content">
      <div class="msg-bubble ${bubbleClass}">${formattedContent}</div>
      <span class="msg-time">${time}</span>
    </div>
  `;

  messagesArea.appendChild(wrapper);
  scrollToBottom();

  // Typing effect for AI messages
  if (role === 'assistant') {
    addTypingEffect(wrapper.querySelector('.msg-bubble'));
  }
}

// ============ TYPING EFFECT ============
function addTypingEffect(element) {
  element.style.opacity = '0';
  element.style.transform = 'translateY(4px)';
  element.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
  requestAnimationFrame(() => {
    element.style.opacity = '1';
    element.style.transform = 'translateY(0)';
  });
}

// ============ TYPING INDICATOR ============
function showTypingIndicator() {
  const messagesArea = document.getElementById('messagesArea');
  const id = 'typing-' + Date.now();

  const indicator = document.createElement('div');
  indicator.className = 'typing-indicator';
  indicator.id = id;
  indicator.innerHTML = `
    <div class="msg-avatar ai-avatar"><i class="fa-solid fa-hexagon-nodes"></i></div>
    <div class="typing-bubble">
      <div class="t-dot"></div>
      <div class="t-dot"></div>
      <div class="t-dot"></div>
    </div>
  `;

  messagesArea.appendChild(indicator);
  scrollToBottom();
  return id;
}

function removeTypingIndicator(id) {
  document.getElementById(id)?.remove();
}

// ============ LOAD SESSION ============
async function loadSession(sessionId) {
  try {
    const response = await fetch(`/chat/api/session/${sessionId}`);
    const data = await response.json();

    if (data.success) {
      currentSessionId = parseInt(sessionId);

      // Clear and hide welcome
      const messagesArea = document.getElementById('messagesArea');
      messagesArea.innerHTML = '';

      // Mark active session
      document.querySelectorAll('.session-item').forEach(item => {
        item.classList.toggle('active', item.dataset.sessionId == sessionId);
      });

      // Render messages
      data.messages.forEach(msg => {
        appendMessage(msg.role, msg.content);
      });

      // Close sidebar on mobile
      if (window.innerWidth <= 768) {
        document.getElementById('chatSidebar').classList.remove('sidebar-open');
      }
    }
  } catch (err) {
    console.error('Error loading session:', err);
  }
}

// ============ DELETE SESSION ============
async function deleteSession(sessionId) {
  if (!confirm('Delete this conversation?')) return;

  try {
    const response = await fetch(`/chat/api/session/${sessionId}`, { method: 'DELETE' });
    const data = await response.json();

    if (data.success) {
      document.querySelector(`.session-item[data-session-id="${sessionId}"]`)?.remove();

      if (currentSessionId == sessionId) {
        currentSessionId = null;
        clearChat();
      }
    }
  } catch (err) {
    console.error('Error deleting session:', err);
  }
}

// ============ START NEW CHAT ============
function startNewChat() {
  currentSessionId = null;
  const messagesArea = document.getElementById('messagesArea');
  messagesArea.innerHTML = `
    <div class="welcome-screen" id="welcomeScreen">
      <div class="ai-avatar-large">
        <i class="fa-solid fa-hexagon-nodes"></i>
        <div class="avatar-ring"></div>
      </div>
      <h2>Hello, I'm <span class="text-gradient">Nexus AI</span></h2>
      <p>Your intelligent career advisor. Ask me anything about career paths, skills, certifications, or learning resources.</p>
      <div class="suggested-prompts">
        <p class="prompts-label">Try asking:</p>
        <div class="prompts-grid">
          <button class="prompt-chip" onclick="usePrompt(this)"><i class="fa-solid fa-chart-bar me-2"></i>Suggest skills for Data Analyst</button>
          <button class="prompt-chip" onclick="usePrompt(this)"><i class="fa-solid fa-robot me-2"></i>Career roadmap for AI Engineer</button>
          <button class="prompt-chip" onclick="usePrompt(this)"><i class="fa-solid fa-certificate me-2"></i>Best certifications for Python</button>
          <button class="prompt-chip" onclick="usePrompt(this)"><i class="fa-solid fa-briefcase me-2"></i>How to become a Full Stack Developer</button>
          <button class="prompt-chip" onclick="usePrompt(this)"><i class="fa-solid fa-cloud me-2"></i>Top cloud computing careers 2024</button>
          <button class="prompt-chip" onclick="usePrompt(this)"><i class="fa-solid fa-shield-halved me-2"></i>Cybersecurity career path guide</button>
        </div>
      </div>
    </div>
  `;
  document.querySelectorAll('.session-item').forEach(i => i.classList.remove('active'));
  document.getElementById('messageInput').focus();
}

// ============ CLEAR CHAT ============
function clearChat() {
  startNewChat();
}

// ============ USE PROMPT ============
function usePrompt(button) {
  const promptText = button.textContent.trim();
  const input = document.getElementById('messageInput');
  input.value = promptText;
  input.focus();
  input.dispatchEvent(new Event('input'));
}

// ============ LOAD SESSION LIST ============
async function loadSessionList() {
  try {
    const response = await fetch('/chat/api/sessions');
    const data = await response.json();

    if (data.success) {
      const sessionList = document.getElementById('sessionList');
      if (!sessionList) return;

      if (data.sessions.length === 0) {
        sessionList.innerHTML = '<div class="no-sessions">No chats yet. Start a conversation!</div>';
        return;
      }

      sessionList.innerHTML = data.sessions.map(s => `
        <div class="session-item" data-session-id="${s.id}">
          <i class="fa-regular fa-message"></i>
          <span class="session-title">${escapeHTML(s.title)}</span>
          <button class="session-delete" data-session-id="${s.id}">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      `).join('');
    }
  } catch (err) {
    console.error('Error loading sessions:', err);
  }
}

// ============ UPDATE SESSION IN SIDEBAR ============
function updateSessionInSidebar(sessionId, title) {
  const sessionList = document.getElementById('sessionList');
  if (!sessionList) return;

  // Remove "no sessions" message
  const noSessions = sessionList.querySelector('.no-sessions');
  if (noSessions) noSessions.remove();

  // Check if session already exists
  const existing = sessionList.querySelector(`[data-session-id="${sessionId}"]`);
  if (!existing) {
    const item = document.createElement('div');
    item.className = 'session-item active';
    item.dataset.sessionId = sessionId;
    item.innerHTML = `
      <i class="fa-regular fa-message"></i>
      <span class="session-title">${escapeHTML(title)}</span>
      <button class="session-delete" data-session-id="${sessionId}">
        <i class="fa-solid fa-trash"></i>
      </button>
    `;
    sessionList.prepend(item);
  }

  // Mark active
  document.querySelectorAll('.session-item').forEach(item => {
    item.classList.toggle('active', item.dataset.sessionId == sessionId);
  });
}

// ============ HELPERS ============
function setLoading(state) {
  isLoading = state;
  const sendBtn = document.getElementById('sendBtn');
  sendBtn.disabled = state;
  sendBtn.innerHTML = state
    ? '<i class="fa-solid fa-circle-notch fa-spin"></i>'
    : '<i class="fa-solid fa-paper-plane"></i>';
}

function showError(message) {
  const alert = document.getElementById('errorAlert');
  alert.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> ${escapeHTML(message)}`;
  alert.style.display = 'flex';
  setTimeout(() => hideError(), 8000);
}

function hideError() {
  const alert = document.getElementById('errorAlert');
  if (alert) alert.style.display = 'none';
}

function scrollToBottom() {
  const area = document.getElementById('messagesArea');
  area.scrollTop = area.scrollHeight;
}

function escapeHTML(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatMarkdown(text) {
  return text
    // Headers
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    // Bold
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // Italic
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // Inline code
    .replace(/`(.+?)`/g, '<code>$1</code>')
    // Numbered list items
    .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
    // Unordered list items
    .replace(/^[•\-\*] (.+)$/gm, '<li>$1</li>')
    // Wrap consecutive li in ul
    .replace(/(<li>.*<\/li>(\n|$))+/g, (match) => `<ul>${match}</ul>`)
    // Line breaks to paragraphs
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(.+)$/gm, (line) => {
      if (line.startsWith('<')) return line;
      return line;
    })
    // Wrap in paragraph
    .replace(/^(?!<[huo]|<li|<\/)(.*)/gm, (line) => line ? `<p>${line}</p>` : '')
    // Clean up empty paragraphs
    .replace(/<p><\/p>/g, '')
    .replace(/<p>(<[huo])/g, '$1')
    .replace(/(<\/[huo][l1-6]>)<\/p>/g, '$1');
}
