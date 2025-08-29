const express = require('express');
const puppeteer = require('puppeteer');
const puppeteerCore = require('puppeteer-core');
const chromium = require('@sparticuz/chromium');
const cors = require('cors');
const helmet = require('helmet');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// API Key validation middleware
const validateApiKey = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  const expectedApiKey = process.env.API_KEY;
  
  if (!expectedApiKey) {
    console.warn('API_KEY environment variable not set');
    return res.status(500).json({ error: 'Server configuration error' });
  }
  
  if (!apiKey || apiKey !== expectedApiKey) {
    return res.status(401).json({ error: 'Invalid API key' });
  }
  
  next();
};

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// HTML to PDF conversion endpoint
app.post('/convert', validateApiKey, async (req, res) => {
  try {
    const { html } = req.body;
    
    if (!html || typeof html !== 'string') {
      return res.status(400).json({ 
        error: 'Invalid input: html field is required and must be a string' 
      });
    }

    let browser;
    
    try {
      // Launch browser with appropriate configuration for different environments
      if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
        // Production/Vercel configuration
        browser = await puppeteerCore.launch({
          args: chromium.args,
          defaultViewport: chromium.defaultViewport,
          executablePath: await chromium.executablePath(),
          headless: chromium.headless,
        });
      } else {
        // Development configuration
        browser = await puppeteer.launch({
          headless: 'new',
          args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
      }

      const page = await browser.newPage();
      
      // Set content and wait for network idle
      await page.setContent(html, { waitUntil: 'networkidle0' });
      
      // Generate PDF
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20px',
          right: '20px',
          bottom: '20px',
          left: '20px'
        }
      });

      await browser.close();

      // Convert to base64
      const pdfBase64 = pdfBuffer.toString('base64');
      const bytes = pdfBuffer.length;

      res.json({
        pdfBase64,
        bytes,
        ok: true
      });

    } catch (browserError) {
      console.error('Browser error:', browserError);
      if (browser) {
        await browser.close();
      }
      throw browserError;
    }

  } catch (error) {
    console.error('Conversion error:', error);
    res.status(500).json({
      error: 'Failed to convert HTML to PDF',
      details: error.message
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    details: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`API Key required: ${process.env.API_KEY ? 'Yes' : 'No'}`);
});

module.exports = app;
