import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './src/routes/authRoutes.js';
import userRoutes from './src/routes/userRoutes.js';
import errorHandler from './src/middleware/errorHandler.js';

dotenv.config();

const app = express();
app.use(express.json());

// Keamanan server
app.use(
  cors({
    origin: ['http://localhost:5432'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  })
);
app.use(helmet());

// Routing utama
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// Middleware error handling global
app.use(errorHandler);

app.listen(process.env.PORT || 5000, () => {
  console.log(`✅ Server running on port ${process.env.PORT}`);
});
