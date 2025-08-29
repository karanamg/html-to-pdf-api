# HTML to PDF API

A Node.js Express API that converts HTML content to PDF using Puppeteer and headless Chromium. The API is designed to be deployable to both Vercel and Google Cloud Run.

## Features

- ✅ Convert HTML to PDF using Puppeteer
- ✅ API key authentication
- ✅ Base64 PDF output
- ✅ File size information
- ✅ CORS enabled
- ✅ Security headers with Helmet
- ✅ Health check endpoint
- ✅ Vercel deployment ready
- ✅ Google Cloud Run deployment ready
- ✅ Comprehensive error handling

## Prerequisites

- Node.js 18 or higher
- npm or yarn

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd html-to-pdf-api
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
# Create a .env file (optional for local development)
echo "API_KEY=your-secret-api-key-here" > .env
```

## Usage

### Starting the Server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

The server will start on port 3000 (or the port specified in the `PORT` environment variable).

### API Endpoints

#### Health Check
```http
GET /health
```

Response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

#### Convert HTML to PDF
```http
POST /convert
Content-Type: application/json
x-api-key: your-secret-api-key-here

{
  "html": "<!DOCTYPE html><html><body><h1>Hello World</h1></body></html>"
}
```

Response:
```json
{
  "pdfBase64": "JVBERi0xLjQKJcOkw7zDtsO...",
  "bytes": 12345,
  "ok": true
}
```

### Testing

Run the test client to verify the API is working:

```bash
# Set environment variables
export API_KEY=your-secret-api-key-here
export API_URL=http://localhost:3000

# Run the test
npm test
```

This will:
1. Test the health endpoint
2. Convert sample HTML to PDF
3. Save the resulting PDF as `output.pdf` in the project directory

## Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `API_KEY` | Secret key for API authentication | Yes | - |
| `PORT` | Server port | No | 3000 |
| `NODE_ENV` | Environment mode | No | development |

## Deployment

### Vercel Deployment

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
vercel
```

3. Set environment variables in Vercel dashboard:
   - `API_KEY`: Your secret API key

### Google Cloud Run Deployment

1. Build the Docker image:
```bash
docker build -t html-to-pdf-api .
```

2. Tag and push to Google Container Registry:
```bash
docker tag html-to-pdf-api gcr.io/YOUR_PROJECT_ID/html-to-pdf-api
docker push gcr.io/YOUR_PROJECT_ID/html-to-pdf-api
```

3. Deploy to Cloud Run:
```bash
gcloud run deploy html-to-pdf-api \
  --image gcr.io/YOUR_PROJECT_ID/html-to-pdf-api \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars API_KEY=your-secret-api-key-here
```

## API Security

The API is protected with an `x-api-key` header. Make sure to:

1. Set a strong, unique API key
2. Keep the API key secret
3. Use HTTPS in production
4. Consider rate limiting for production use

## Error Handling

The API returns appropriate HTTP status codes:

- `200`: Success
- `400`: Invalid input (missing or invalid HTML)
- `401`: Invalid or missing API key
- `404`: Endpoint not found
- `500`: Internal server error

## Performance Considerations

- The API uses headless Chromium for PDF generation
- Large HTML documents may take longer to process
- Consider implementing caching for repeated requests
- Monitor memory usage in production

## Troubleshooting

### Common Issues

1. **Chromium not found**: Make sure `@sparticuz/chromium` is installed
2. **Permission denied**: Check file permissions and user settings
3. **Memory issues**: Increase memory limits for large documents
4. **Timeout errors**: Increase function timeout in Vercel settings

### Development vs Production

The API automatically detects the environment:
- **Development**: Uses local Chromium installation
- **Production/Vercel**: Uses `@sparticuz/chromium` package

## License

MIT License - see LICENSE file for details.
