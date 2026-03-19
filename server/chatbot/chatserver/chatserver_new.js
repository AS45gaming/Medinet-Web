import express from 'express';
import mongoose from 'mongoose';
import bodyParser from 'body-parser';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import fs from 'fs';
import dotenv from 'dotenv';

import chatRoutes from '../chatRoute.js';
import Conversation from '../Conversation.js';
import DiseaseAlert from '../DiseaseAlert.js';
import AreaAlert from '../AreaAlert.js';

dotenv.config(); // use correct path if needed

mongoose.connect(process.env.DATABASE_URL || 'mongodb://localhost:27017/medinet')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => {
    console.error('MongoDB connection error:', err.message);
    console.log('Server will continue but database operations will fail');
  });

const PORT = process.env.PORT || 4004;
const app = express();
const server = createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3005",
    methods: ["GET", "POST"],
    credentials: true
  }
});

