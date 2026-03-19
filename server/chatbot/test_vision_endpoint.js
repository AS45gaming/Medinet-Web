/**
 * Test script to check if vision endpoint is working
 * Run: node test_vision_endpoint.js
 */

import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';

const CHATBOT_URL = process.env.CHATBOT_SERVICE_URL || 'http://localhost:5001';
const NODE_SERVER_URL = 'http://localhost:4004';

async function testPythonService() {
  console.log('🧪 Testing Python Chatbot Service...');
  console.log(`📍 URL: ${CHATBOT_URL}`);
  
  try {
    const healthResponse = await axios.get(`${CHATBOT_URL}/health`);
    console.log('✅ Python service is running');
    console.log('   Health:', healthResponse.data);
    return true;
  } catch (error) {
    console.error('❌ Python service is NOT running');
    console.error('   Error:', error.message);
    console.error(`   Please start the Python service: cd Chatbot && python app.py`);
    return false;
  }
}

async function testNodeService() {
  console.log('\n🧪 Testing Node.js Chatbot Server...');
  console.log(`📍 URL: ${NODE_SERVER_URL}`);
  
  try {
    const healthResponse = await axios.get(`${NODE_SERVER_URL}/api/chat/health`);
    console.log('✅ Node.js service is running');
    console.log('   Health:', healthResponse.data);
    return true;
  } catch (error) {
    console.error('❌ Node.js service is NOT running');
    console.error('   Error:', error.message);
    return false;
  }
}

async function testVisionEndpoint() {
  console.log('\n🧪 Testing Vision Endpoint...');
  
  // Create a dummy image file for testing
  const testImagePath = path.join(process.cwd(), 'test_image.txt');
  fs.writeFileSync(testImagePath, 'dummy image data');
  
  try {
    const formData = new FormData();
    formData.append('image', fs.createReadStream(testImagePath), {
      filename: 'test.jpg',
      contentType: 'image/jpeg'
    });
    formData.append('age', '30');
    formData.append('provider', 'openai');
    
    console.log(`📤 Sending test request to: ${NODE_SERVER_URL}/api/chat/vision`);
    
    const response = await axios.post(`${NODE_SERVER_URL}/api/chat/vision`, formData, {
      headers: formData.getHeaders(),
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
      timeout: 10000
    });
    
    console.log('✅ Vision endpoint is accessible');
    console.log('   Response status:', response.status);
    return true;
  } catch (error) {
    console.error('❌ Vision endpoint test failed');
    console.error('   Status:', error.response?.status);
    console.error('   Error:', error.message);
    console.error('   Details:', error.response?.data);
    return false;
  } finally {
    // Clean up
    if (fs.existsSync(testImagePath)) {
      fs.unlinkSync(testImagePath);
    }
  }
}

async function runTests() {
  console.log('='.repeat(60));
  console.log('🔍 Vision Endpoint Diagnostic Test');
  console.log('='.repeat(60));
  
  const pythonOk = await testPythonService();
  const nodeOk = await testNodeService();
  
  if (pythonOk && nodeOk) {
    await testVisionEndpoint();
  } else {
    console.log('\n⚠️  Cannot test vision endpoint - services not running');
  }
  
  console.log('\n' + '='.repeat(60));
}

runTests().catch(console.error);

