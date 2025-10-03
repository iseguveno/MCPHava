    // test-weather.mjs
import { spawn } from 'child_process';
import { createInterface } from 'readline';

// MCP sunucusunu başlat
const serverProcess = spawn('node', ['server.mjs'], {
  stdio: ['pipe', 'pipe', 'pipe']
});

let messageId = 0;

// Sunucuya mesaj gönder
function sendMessage(method, params = {}) {
  const message = {
    jsonrpc: '2.0',
    id: messageId++,
    method: method,
    params: params
  };
  
  const messageStr = JSON.stringify(message) + '\n';
  console.log('📤 Gönderilen:', messageStr);
  serverProcess.stdin.write(messageStr);
}

// Sunucudan gelen mesajları oku
const rl = createInterface({
  input: serverProcess.stdout,
  crlfDelay: Infinity
});

rl.on('line', (line) => {
  console.log('📥 Gelen:', line);
  try {
    const response = JSON.parse(line);
    console.log('✅ Yanıt:', JSON.stringify(response, null, 2));
  } catch (e) {
    console.log('⚠️  JSON parse edilemedi');
  }
});

// Hata mesajlarını göster
serverProcess.stderr.on('data', (data) => {
  console.log('ℹ️  Server log:', data.toString());
});

// Test senaryosu
setTimeout(() => {
  console.log('\n=== Test 1: Initialize ===');
  sendMessage('initialize', {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: { name: 'test-client', version: '1.0.0' }
  });
}, 500);

setTimeout(() => {
  console.log('\n=== Test 2: List Tools ===');
  sendMessage('tools/list');
}, 1500);

setTimeout(() => {
  console.log('\n=== Test 3: Get Weather for Ankara ===');
  sendMessage('tools/call', {
    name: 'get_weather',
    arguments: { city: 'Ankara' }
  });
}, 2500);

setTimeout(() => {
  console.log('\n=== Test 4: Get Weather for Istanbul ===');
  sendMessage('tools/call', {
    name: 'get_weather',
    arguments: { city: 'Istanbul' }
  });
}, 4000);

// 10 saniye sonra çık (hava durumu API'si için daha fazla zaman)
setTimeout(() => {
  console.log('\n✅ Testler tamamlandı!');
  serverProcess.kill();
  process.exit(0);
}, 10000);

// Process sonlandığında temizlik
process.on('exit', () => {
  serverProcess.kill();
});