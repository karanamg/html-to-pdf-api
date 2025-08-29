const fs = require('fs');

async function testVercelDeployment() {
    const API_URL = 'https://html-to-pdf-6f8m73y8z-gurus-projects-025a386b.vercel.app';
    const API_KEY = '1234567890';
    
    console.log('🚀 Testing Vercel Deployment Status...');
    console.log(`API URL: ${API_URL}`);
    console.log(`API Key: ${API_KEY.substring(0, 8)}...`);
    
    try {
        // Test the health endpoint
        console.log('\n1. Testing health endpoint...');
        const healthResponse = await fetch(`${API_URL}/api/health`);
        const healthData = await healthResponse.json();
        console.log('✅ Health check result:', healthData);
        
        // Test the convert endpoint
        console.log('\n2. Testing convert endpoint...');
        const convertResponse = await fetch(`${API_URL}/api/convert`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': API_KEY
            },
            body: JSON.stringify({
                html: '<!DOCTYPE html><html><body><h1>Vercel Test</h1><p>Testing deployment status!</p></body></html>'
            })
        });
        
        const result = await convertResponse.json();
        
        if (result.ok) {
            console.log('✅ PDF generation successful!');
            console.log(`PDF size: ${result.bytes} bytes`);
        } else {
            console.log('⚠️  Vercel deployment status:');
            console.log(`   Error: ${result.error}`);
            console.log(`   Details: ${result.details}`);
            console.log(`   HTML length: ${result.bytes} characters`);
            console.log('\n📋 Alternatives provided:');
            result.alternatives.forEach((alt, index) => {
                console.log(`   ${index + 1}. ${alt}`);
            });
            console.log(`\n🔗 Local server: ${result.localServer}`);
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

// Run the test
testVercelDeployment();
