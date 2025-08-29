# 🚀 Google Cloud Run Deployment Guide

## Prerequisites

1. **Google Cloud Account** (free tier available)
2. **Google Cloud CLI** installed
3. **Docker** (optional, Cloud Build handles this)

## Step-by-Step Deployment

### 1. Install Google Cloud CLI

**macOS (using Homebrew):**
```bash
brew install --cask google-cloud-sdk
```

**Alternative (manual):**
```bash
curl https://sdk.cloud.google.com | bash
exec -l $SHELL
```

### 2. Initialize Google Cloud

```bash
gcloud init
```

Follow the prompts to:
- Log in to your Google account
- Select or create a project
- Choose a default region

### 3. Enable Required APIs

```bash
gcloud services enable run.googleapis.com
gcloud services enable cloudbuild.googleapis.com
```

### 4. Deploy to Cloud Run

**Option A: Using the deployment script**
```bash
# Edit the script first to set your project ID
nano deploy-to-gcp.sh
# Change "your-project-id" to your actual project ID

# Run the deployment
./deploy-to-gcp.sh
```

**Option B: Manual deployment**
```bash
# Set your project ID
export PROJECT_ID="your-actual-project-id"
export SERVICE_NAME="html-to-pdf-api"
export REGION="us-central1"

# Build and deploy
gcloud builds submit --tag gcr.io/$PROJECT_ID/$SERVICE_NAME

gcloud run deploy $SERVICE_NAME \
  --image gcr.io/$PROJECT_ID/$SERVICE_NAME \
  --platform managed \
  --region $REGION \
  --allow-unauthenticated \
  --set-env-vars API_KEY=your-secure-api-key-here \
  --memory 2Gi \
  --cpu 2 \
  --timeout 300 \
  --max-instances 10
```

## Configuration Options

### Environment Variables
- `API_KEY`: Your secure API key for authentication

### Resource Allocation
- `--memory 2Gi`: 2GB RAM (sufficient for PDF generation)
- `--cpu 2`: 2 CPU cores
- `--timeout 300`: 5-minute timeout
- `--max-instances 10`: Maximum 10 concurrent instances

### Security
- `--allow-unauthenticated`: Makes the service publicly accessible
- Use API key authentication for security

## Testing Your Deployment

### Health Check
```bash
curl https://your-service-url/health
```

### Convert HTML to PDF
```bash
curl -X POST https://your-service-url/convert \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-secure-api-key-here" \
  -d '{"html": "<!DOCTYPE html><html><body><h1>Hello World!</h1></body></html>"}'
```

## Cost Estimation

### Free Tier (Always Free)
- 2 million requests per month
- 360,000 vCPU-seconds per month
- 180,000 GiB-seconds of memory per month

### Typical Usage
- **100 PDFs/day**: FREE
- **1,000 PDFs/day**: FREE
- **10,000 PDFs/day**: ~$1-5/month

## Troubleshooting

### Common Issues

1. **"Permission denied"**
   ```bash
   gcloud auth login
   gcloud config set project YOUR_PROJECT_ID
   ```

2. **"API not enabled"**
   ```bash
   gcloud services enable run.googleapis.com
   gcloud services enable cloudbuild.googleapis.com
   ```

3. **"Image not found"**
   - Make sure you're in the correct directory
   - Check that Dockerfile exists
   - Verify project ID is correct

### Useful Commands

```bash
# List your services
gcloud run services list

# View service details
gcloud run services describe html-to-pdf-api --region=us-central1

# View logs
gcloud logs read --service=html-to-pdf-api

# Delete service (if needed)
gcloud run services delete html-to-pdf-api --region=us-central1
```

## Security Best Practices

1. **Use a strong API key**
2. **Consider using Cloud IAM** for production
3. **Monitor usage** with Cloud Monitoring
4. **Set up alerts** for high usage
5. **Regular security updates**

## Next Steps

1. **Set up monitoring** with Cloud Monitoring
2. **Configure custom domain** (optional)
3. **Set up CI/CD** with Cloud Build
4. **Add rate limiting** for production use
5. **Implement caching** for better performance
