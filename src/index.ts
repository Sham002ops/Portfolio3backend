import express from 'express';
import { Request, Response } from 'express';
import dotenv from 'dotenv';
import { ContactFormData } from './types';
import { sendOwnerNotificationEmail, sendClientThankYouEmail } from './services/brevoService';
import { sendTelegramNotification } from './services/telegramService';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';


dotenv.config();

const app = express();
const PORT = parseInt(process.env.PORT || '4000');

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

import cors from 'cors';

const corsOptions = {
  origin: process.env.FRONTEND_URL || 'https://webamez.com',
  methods: ['POST'],
  credentials: true,
  maxAge: 86400,
};

app.use(cors(corsOptions));


app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
  },
}));


// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'Portfolio Contact API'
  });
});

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs
  message: 'Too many contact requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Main contact form endpoint
app.post('/api/request-call',contactLimiter, async (req: Request, res: Response) => {
  try {
    const formData: ContactFormData = req.body;

    // Validation
    if (!formData.name?.trim() || !formData.email?.trim() || !formData.message?.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Name, email, and message are required fields'
      });
    }

    // Email validation (basic)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a valid email address'
      });
    }

    // Phone validation (optional field, but validate format if provided)
    if (formData.phone && formData.phone.trim()) {
      const phoneRegex = /^[\d\s\-\+\(\)]+$/;
      if (!phoneRegex.test(formData.phone) || formData.phone.replace(/\D/g, '').length < 10) {
        return res.status(400).json({
          success: false,
          error: 'Please provide a valid phone number (minimum 10 digits)'
        });
      }
    }

    console.log(`📧 New contact form submission from: ${formData.name} <${formData.email}>`);

    // 1. Send notification to OWNER
    try {
      await sendOwnerNotificationEmail(formData);
      console.log(`✅ Owner notification sent successfully`);
    } catch (error) {
      console.error('❌ Error sending owner notification:', error);
      // Continue even if owner email fails
    }

    // 2. Send Telegram notification
    try {
      await sendTelegramNotification(formData);
      console.log(`✅ Telegram notification sent`);
    } catch (error) {
      console.error('❌ Telegram error:', error);
    }

    // 3. Send thank-you to CLIENT
    try {
      await sendClientThankYouEmail(formData);
      console.log(`✅ Client thank-you email sent successfully to ${formData.email}`);
    } catch (error) {
      console.error('❌ Error sending client thank-you email:', error);
      // Continue even if client email fails
    }

    console.log(`✅ New lead processed: ${formData.name} <${formData.email}>`);

    res.status(200).json({
      success: true,
      message: 'Thank you for reaching out! I\'ll get back to you within 24 hours.'
    });

  } catch (error) {
    console.error('🚨 Request-call endpoint error:', error);
    res.status(500).json({
      success: false,
      error: 'Something went wrong. Please try again or email me directly.'
    });
  }
});

// 404 handler - catches all undefined routes
app.use((req: Request, res: Response) => {
  res.status(404).json({ 
    error: 'Endpoint not found',
    available: ['/health', '/api/request-call']
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`📮 Contact endpoint: POST http://localhost:${PORT}/api/request-call\n`);
});
