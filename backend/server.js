const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { pool, testConnection } = require('./config/db');
const studentRoutes = require('./routes/studentRoutes');

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const HOST = '0.0.0.0';

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',')
      .map((origin) => origin.trim())
      .filter(Boolean)
  : null;

app.use(
  cors(
    allowedOrigins && allowedOrigins.length > 0
      ? {
          origin(origin, callback) {
            if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
              return callback(null, true);
            }
            return callback(new Error(`Origin ${origin} is not allowed by CORS`));
          },
        }
      : undefined
  )
);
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

    app.listen(PORT, HOST, () => {
      console.log(`Server is running on http://${HOST}:${PORT}`);
    });
  } catch (error) {
    console.error('Unexpected error while starting the server:', error.message);
    await pool.end();
    process.exit(1);
  }
}

startServer();
