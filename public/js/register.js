const messageEl = document.getElementById('message');
const form = document.getElementById('registerForm');

function showMessage(text, isError = false) {
  messageEl.className = isError ? 'note error' : 'note';
  messageEl.textContent = text;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const role = document.getElementById('role').value;

  try {
    const response = await fetch('/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role }),
    });

    const data = await response.json();

    if (!response.ok) {
      showMessage(data.message || 'Registration failed', true);
      return;
    }

    showMessage('Registration successful. Redirecting to login...');
    setTimeout(() => {
      window.location.href = '/login.html';
    }, 900);
  } catch (error) {
    showMessage('Request failed. Please try again.', true);
  }
});
