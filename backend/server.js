const express = require('express');
const cors = require('cors');
const path = require('path');

const userRoutes = require('./routes/users');
const bookRoutes = require('./routes/books');
const borrowRoutes = require('./routes/borrow');
const { waitForDatabase } = require('./config/db');
const { initializeTables } = require('./config/initDb');

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(userRoutes);
app.use(bookRoutes);
app.use(borrowRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ message: 'Library backend is healthy' });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.use((error, req, res, next) => {
  res.status(500).json({ message: 'Unexpected server error', error: error.message });
});

async function start() {
  try {
    await waitForDatabase();
    await initializeTables();

    app.listen(port, '0.0.0.0', () => {
      // eslint-disable-next-line no-console
      console.log(`Backend running on http://localhost:${port}`);
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to start backend:', error.message);
    process.exit(1);
  }
}

start();
