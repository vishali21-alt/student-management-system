const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { pool, testConnection } = require('./config/db');
const studentRoutes = require('./routes/studentRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use('/api', studentRoutes);

app.get('/', (req, res) => {
  res.send('Student Management API is running!');
});

async function startServer() {
  try {
    const isConnected = await testConnection();

    if (!isConnected) {
      console.error('Server startup aborted: unable to connect to the MySQL database.');
      await pool.end();
      process.exit(1);
    }

    console.log('Database connected. Starting Express server...');

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Unexpected error while starting the server:', error.message);
    await pool.end();
    process.exit(1);
  }
}

startServer();
