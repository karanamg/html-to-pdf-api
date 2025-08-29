const puppeteer = require('puppeteer');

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

module.exports = async (req, res) => {
  // Handle CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-api-key');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Validate API key
    validateApiKey(req, res, () => {});
    
    const { html } = req.body;
    
    if (!html || typeof html !== 'string') {
      return res.status(400).json({ 
        error: 'Invalid input: html field is required and must be a string' 
      });
    }

    // For Vercel deployment, provide a helpful response
    if (process.env.VERCEL) {
      return res.json({
        error: 'PDF generation not available in Vercel',
        details: 'Due to serverless environment limitations, PDF generation is not available in this deployment.',
        alternatives: [
          'Use the local server for full functionality',
          'Deploy to a platform that supports Puppeteer (like Google Cloud Run)',
          'Use a different PDF generation service'
        ],
        localServer: 'http://localhost:3000/convert',
        html: html.substring(0, 100) + '...',
        bytes: html.length,
        ok: false
      });
    }

    let browser;
    
    try {
      // Launch browser with Vercel-optimized configuration
      browser = await puppeteer.launch({
        headless: 'new',
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-gpu',
          '--no-first-run',
          '--no-zygote',
          '--single-process',
          '--disable-web-security',
          '--disable-features=VizDisplayCompositor',
          '--disable-background-timer-throttling',
          '--disable-backgrounding-occluded-windows',
          '--disable-renderer-backgrounding',
          '--disable-field-trial-config',
          '--disable-ipc-flooding-protection'
        ],
        executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined
      });

      const page = await browser.newPage();
      
      // Set content and wait for network idle
      await page.setContent(html, { waitUntil: 'networkidle0' });
      
      // Generate PDF with optimized settings
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20px',
          right: '20px',
          bottom: '20px',
          left: '20px'
        },
        preferCSSPageSize: false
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
      
      // Return a more helpful error message
      res.status(500).json({
        error: 'PDF generation failed',
        details: 'The server is unable to generate PDFs at this time. Please try again later or use the local server for full functionality.',
        browserError: process.env.NODE_ENV === 'development' ? browserError.message : undefined,
        localServer: 'http://localhost:3000/convert'
      });
    }

  } catch (error) {
    console.error('Conversion error:', error);
    res.status(500).json({
      error: 'Failed to convert HTML to PDF',
      details: error.message
    });
  }
};
