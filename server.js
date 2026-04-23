const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const borrowRoutes = require('./routes/borrowRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

app.use(authRoutes);
app.use(bookRoutes);
app.use(borrowRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ message: 'Library API is running' });
});

app.use((err, req, res, next) => {
  return res.status(500).json({ message: 'Unexpected server error', error: err.message });
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server running on http://localhost:${PORT}`);
});
