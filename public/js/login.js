const messageEl = document.getElementById('message');
const form = document.getElementById('loginForm');

function showMessage(text, isError = false) {
  messageEl.className = isError ? 'note error' : 'note';
  messageEl.textContent = text;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  try {
    const response = await fetch('/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      showMessage(data.message || 'Login failed', true);
      return;
    }

    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    window.location.href = '/dashboard.html';
  } catch (error) {
    showMessage('Request failed. Please try again.', true);
  }
});
