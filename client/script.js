/*
 * Client‑side logic for the WatchTower POC. This script wires up
 * the forms on the page to the backend API. It uses the Fetch API
 * to send JSON requests and renders responses into the DOM. You can
 * deploy this as a static site on any web server or use Express to
 * serve the files.
 */

const apiUrl = '';
// apiUrl intentionally left blank because the client can be served
// from the same origin as the API by Express. When deploying the
// client separately (e.g. on a different domain), specify the full
// base URL here, e.g. 'https://your-backend.onrender.com'.

// Register user form handler
document.getElementById('register-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const name = document.getElementById('reg-name').value.trim();
  try {
    const res = await fetch(apiUrl + '/api/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password, name })
    });
    const data = await res.json();
    if (res.ok) {
      document.getElementById('reg-result').textContent = `Registered! UID: ${data.uid}`;
      document.getElementById('register-form').reset();
    } else {
      document.getElementById('reg-result').textContent = `Error: ${data.message}`;
    }
  } catch (err) {
    document.getElementById('reg-result').textContent = `Error: ${err.message}`;
  }
});

// Transaction form handler
document.getElementById('transaction-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const userId = document.getElementById('user-id').value.trim();
  const sender = document.getElementById('sender').value.trim();
  const receiver = document.getElementById('receiver').value.trim();
  const amount = document.getElementById('amount').value;
  const description = document.getElementById('description').value.trim();
  try {
    const res = await fetch(apiUrl + '/api/transaction', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ userId, sender, receiver, amount, description })
    });
    const data = await res.json();
    if (res.ok) {
      const flagMsg = data.flagged ? 'This transaction has been flagged.' : 'Transaction recorded.';
      document.getElementById('transaction-result').textContent = `${flagMsg} ID: ${data.transactionId}`;
      document.getElementById('transaction-form').reset();
    } else {
      document.getElementById('transaction-result').textContent = `Error: ${data.message}`;
    }
  } catch (err) {
    document.getElementById('transaction-result').textContent = `Error: ${err.message}`;
  }
});

// Refresh report handler
document.getElementById('refresh-report').addEventListener('click', async () => {
  try {
    const res = await fetch(apiUrl + '/api/report');
    const data = await res.json();
    const list = document.getElementById('flagged-list');
    list.innerHTML = '';
    if (res.ok && data.flagged && data.flagged.length > 0) {
      data.flagged.forEach(trx => {
        const li = document.createElement('li');
        li.textContent = `ID: ${trx.id} | Sender: ${trx.sender} | Receiver: ${trx.receiver} | Amount: ${trx.amount}`;
        list.appendChild(li);
      });
    } else {
      const li = document.createElement('li');
      li.textContent = 'No flagged transactions.';
      list.appendChild(li);
    }
  } catch (err) {
    const list = document.getElementById('flagged-list');
    list.innerHTML = '';
    const li = document.createElement('li');
    li.textContent = `Error: ${err.message}`;
    list.appendChild(li);
  }
});