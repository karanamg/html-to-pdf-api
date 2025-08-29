const fs = require('fs');

// Sample HTML content for testing
const sampleHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Vercel Test</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        .header { text-align: center; color: #333; }
        .content { margin: 20px 0; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Vercel Deployment Test</h1>
        <p>Successfully deployed to Vercel!</p>
    </div>
    <div class="content">
        <h2>Features Working:</h2>
        <ul>
            <li>✅ HTML to PDF conversion</li>
            <li>✅ API key authentication</li>
            <li>✅ Base64 output</li>
            <li>✅ File size information</li>
        </ul>
    </div>
</body>
</html>
`;

async function testVercelAPI() {
    const API_URL = 'https://html-to-pdf-ki6xyn7s7-gurus-projects-025a386b.vercel.app';
    const API_KEY = '1234567890'; // The API key we set in Vercel
    
    console.log('🚀 Testing Vercel Deployment...');
    console.log(`API URL: ${API_URL}`);
    console.log(`API Key: ${API_KEY.substring(0, 8)}...`);
    
    try {
        // Test the health endpoint
        console.log('\n1. Testing health endpoint...');
        const healthResponse = await fetch(`${API_URL}/api/health`);
        const healthData = await healthResponse.json();
        console.log('Health check result:', healthData);
        
        // Test the convert endpoint
        console.log('\n2. Testing convert endpoint...');
        const convertResponse = await fetch(`${API_URL}/api/convert`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': API_KEY
            },
            body: JSON.stringify({
                html: sampleHTML
            })
        });
        
        if (!convertResponse.ok) {
            const errorData = await convertResponse.json();
            throw new Error(`API Error: ${convertResponse.status} - ${errorData.error}`);
        }
        
        const result = await convertResponse.json();
        console.log('Conversion successful!');
        console.log(`PDF size: ${result.bytes} bytes`);
        console.log(`Base64 length: ${result.pdfBase64.length} characters`);
        
        // Save the PDF locally
        const pdfBuffer = Buffer.from(result.pdfBase64, 'base64');
        const outputPath = 'vercel-test-output.pdf';
        fs.writeFileSync(outputPath, pdfBuffer);
        
        console.log(`\n✅ PDF saved successfully to: ${outputPath}`);
        console.log(`📄 File size: ${(result.bytes / 1024).toFixed(2)} KB`);
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        
        if (error.message.includes('fetch')) {
            console.log('\n💡 The API might be protected. You can:');
            console.log('1. Visit the Vercel dashboard to disable deployment protection');
            console.log('2. Or use the local version for testing');
        }
        
        process.exit(1);
    }
}

// Run the test
testVercelAPI();
