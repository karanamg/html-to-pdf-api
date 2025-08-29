const fs = require('fs');

// Test different API keys to find the correct one
const testApiKeys = [
  '1234567890',           // The one we set in Vercel
  'test-api-key-12345',   // Local development key
  'your-api-key-here'     // Placeholder
];

const sampleHTML = `
<!DOCTYPE html>
<html>
<head>
    <title>Postman Test</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        .header { text-align: center; color: #333; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Postman Test Success!</h1>
        <p>If you see this PDF, the API is working correctly.</p>
    </div>
</body>
</html>
`;

async function testApiKeysForPostman() {
    const API_URL = 'https://html-to-pdf-ki6xyn7s7-gurus-projects-025a386b.vercel.app';
    
    console.log('🔍 Testing API keys for Vercel deployment...\n');
    
    for (const apiKey of testApiKeys) {
        try {
            console.log(`Testing API key: ${apiKey.substring(0, 8)}...`);
            
            const response = await fetch(`${API_URL}/api/convert`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': apiKey
                },
                body: JSON.stringify({
                    html: sampleHTML
                })
            });
            
            if (response.ok) {
                const result = await response.json();
                console.log(`✅ SUCCESS! API key works: ${apiKey.substring(0, 8)}...`);
                console.log(`   PDF size: ${result.bytes} bytes`);
                
                // Save the PDF
                const pdfBuffer = Buffer.from(result.pdfBase64, 'base64');
                fs.writeFileSync('postman-test-success.pdf', pdfBuffer);
                console.log(`   PDF saved as: postman-test-success.pdf`);
                
                console.log('\n📋 POSTMAN CONFIGURATION:');
                console.log('URL: ' + API_URL + '/api/convert');
                console.log('Method: POST');
                console.log('Headers:');
                console.log('  Content-Type: application/json');
                console.log('  x-api-key: ' + apiKey);
                console.log('Body (raw JSON):');
                console.log('  {"html": "<!DOCTYPE html><html><body><h1>Hello World!</h1></body></html>"}');
                
                return apiKey; // Found the working key
            } else {
                const errorData = await response.json();
                console.log(`❌ Failed: ${response.status} - ${errorData.error}`);
            }
        } catch (error) {
            console.log(`❌ Error: ${error.message}`);
        }
        console.log('');
    }
    
    console.log('❌ No working API key found. Please check your Vercel environment variables.');
    return null;
}

// Run the test
testApiKeysForPostman();
