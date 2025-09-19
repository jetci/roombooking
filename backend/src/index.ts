/// <reference types="node" />

// FIX: Aliased Request and Response to avoid type conflicts.
import express, { Request as ExpressRequest, Response as ExpressResponse } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
// FIX: Using namespace import for PrismaClient to resolve the "no exported member" error.
import * as Prisma from '@prisma/client';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const app = express();
const port = process.env.APP_PORT || 5000;
// FIX: Instantiating PrismaClient from the namespace.
export const prisma = new Prisma.PrismaClient();

// Middlewares
app.use(cors({
  origin: process.env.CORS_ORIGIN
}));
app.use(express.json({ limit: '10mb' })); // Increase limit for image uploads

// Health check route
// FIX: Used aliased express types for request and response objects.
app.get('/api/health', (req: ExpressRequest, res: ExpressResponse) => {
  res.status(200).json({ status: 'ok', message: 'API is running' });
});

// AI Assistant Proxy Route
// FIX: Used aliased express types for request and response objects.
app.post('/api/ai-assistant', async (req: ExpressRequest, res: ExpressResponse) => {
  const { prompt, rooms, bookings } = req.body;

  if (!prompt || !rooms || !bookings) {
    return res.status(400).json({ error: 'Missing prompt, rooms, or bookings data.' });
  }

  if (!process.env.API_KEY) {
    console.error('API_KEY not found in environment variables.');
    return res.status(500).json({ error: 'API key is not configured on the server.' });
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.API_KEY!);

    const now = new Date().toISOString();
    const roomsContext = `Here are the available rooms:\n${rooms.map((r: any) =>
      `- Room ID: ${r.id}, Name: ${r.name}, Capacity: ${r.capacity}, Amenities: ${r.amenities.join(', ')}`
    ).join('\n')}`;

    const bookingsContext = `Here are the existing bookings (today onwards):\n${bookings
      .filter((b: any) => new Date(b.end) > new Date())
      .map((b: any) =>
        `- Booking for Room ID ${b.roomId} from ${b.start} to ${b.end}.`
      ).join('\n')}`;
    
    const context = `Current date and time is ${now}.\n\n${roomsContext}\n\n${bookingsContext}`;
    const fullPrompt = `${context}\n\nUser request: "${prompt}"\n\nBased on the user's request, the available rooms, and existing bookings, find the best available room and suggest a specific start time. The booking should not overlap with existing bookings for the chosen room. Suggest a time today or in the future. Prioritize finding a slot as soon as possible that fits the request.

Please respond with a JSON object containing:
- roomId: The ID of the suggested room
- suggestedStartTimeISO: The suggested start time in ISO 8601 format
- reasoning: A brief explanation for why this room and time were chosen`;

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    const text = response.text();

    // Try to parse JSON response
    try {
      const jsonResponse = JSON.parse(text);
      res.json(jsonResponse);
    } catch (parseError) {
      // If JSON parsing fails, return a structured response
      res.json({
        roomId: rooms[0]?.id || '',
        suggestedStartTimeISO: new Date().toISOString(),
        reasoning: text
      });
    }

  } catch (error) {
    console.error('Error calling Gemini API:', error);
    res.status(500).json({ error: 'Failed to get suggestion from AI assistant.' });
  }
});

// Import and use API routes
import apiRoutes from './routes';
app.use('/api', apiRoutes);


async function main() {
    app.listen(port, () => {
      console.log(`[server]: Server is running at http://localhost:${port}`);
    });
}

main()
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
