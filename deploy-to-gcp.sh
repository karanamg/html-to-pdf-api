#!/bin/bash

echo "🚀 Deploying HTML to PDF API to Google Cloud Run"
echo "================================================"

# Configuration
PROJECT_ID="your-project-id"  # Replace with your actual project ID
SERVICE_NAME="html-to-pdf-api"
REGION="us-central1"
IMAGE_NAME="gcr.io/$PROJECT_ID/$SERVICE_NAME"

echo "📋 Configuration:"
echo "   Project ID: $PROJECT_ID"
echo "   Service Name: $SERVICE_NAME"
echo "   Region: $REGION"
echo "   Image: $IMAGE_NAME"
echo ""

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo "❌ Google Cloud CLI is not installed."
    echo "   Please install it first:"
    echo "   brew install --cask google-cloud-sdk"
    echo "   or visit: https://cloud.google.com/sdk/docs/install"
    exit 1
fi

echo "✅ Google Cloud CLI found"

# Check if user is authenticated
if ! gcloud auth list --filter=status:ACTIVE --format="value(account)" | grep -q .; then
    echo "🔐 Please authenticate with Google Cloud:"
    echo "   gcloud auth login"
    echo "   gcloud config set project $PROJECT_ID"
    exit 1
fi

echo "✅ User authenticated"

# Set the project
echo "📁 Setting project to $PROJECT_ID..."
gcloud config set project $PROJECT_ID

# Enable required APIs
echo "🔧 Enabling required APIs..."
gcloud services enable run.googleapis.com
gcloud services enable cloudbuild.googleapis.com

# Build and push the Docker image
echo "🏗️  Building and pushing Docker image..."
gcloud builds submit --tag $IMAGE_NAME

# Deploy to Cloud Run
echo "🚀 Deploying to Cloud Run..."
gcloud run deploy $SERVICE_NAME \
  --image $IMAGE_NAME \
  --platform managed \
  --region $REGION \
  --allow-unauthenticated \
  --set-env-vars API_KEY=your-production-api-key-here \
  --memory 2Gi \
  --cpu 2 \
  --timeout 300 \
  --max-instances 10

echo ""
echo "🎉 Deployment completed!"
echo "📋 Service URL: https://$SERVICE_NAME-$(gcloud run services describe $SERVICE_NAME --region=$REGION --format='value(status.url)' | cut -d'-' -f2-)"
echo ""
echo "🧪 Test your API:"
echo "   curl -X POST https://$SERVICE_NAME-$(gcloud run services describe $SERVICE_NAME --region=$REGION --format='value(status.url)' | cut -d'-' -f2-)/convert \\"
echo "     -H \"Content-Type: application/json\" \\"
echo "     -H \"x-api-key: your-production-api-key-here\" \\"
echo "     -d '{\"html\": \"<h1>Hello World!</h1>\"}'"
echo ""
echo "💡 Remember to:"
echo "   1. Replace 'your-project-id' with your actual Google Cloud project ID"
echo "   2. Set a secure API key in the environment variables"
echo "   3. Update the API key in your client applications"
