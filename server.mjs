#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';

const server = new Server(
  {
    name: 'weather-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Hava durumu bilgisi alma fonksiyonu (Open-Meteo API kullanır - ücretsiz)
async function getWeather(city) {
  try {
    // Şehir koordinatlarını almak için geocoding API
    const geoResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=tr&format=json`
    );
    const geoData = await geoResponse.json();
    
    if (!geoData.results || geoData.results.length === 0) {
      return `Şehir bulunamadı: ${city}`;
    }
    
    const { latitude, longitude, name, country } = geoData.results[0];
    
    // Hava durumu bilgisi alma
    const weatherResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`
    );
    const weatherData = await weatherResponse.json();
    
    const current = weatherData.current;
    const weatherCode = getWeatherDescription(current.weather_code);
    
    return `
🌍 Şehir: ${name}, ${country}
🌡️ Sıcaklık: ${current.temperature_2m}°C
💧 Nem: ${current.relative_humidity_2m}%
🌬️ Rüzgar: ${current.wind_speed_10m} km/s
☁️ Durum: ${weatherCode}
📅 Güncelleme: ${current.time}
    `.trim();
    
  } catch (error) {
    return `Hava durumu bilgisi alınırken hata oluştu: ${error.message}`;
  }
}

// WMO hava durumu kodlarını açıklamaya çevir
function getWeatherDescription(code) {
  const descriptions = {
    0: 'Açık',
    1: 'Çoğunlukla açık',
    2: 'Parçalı bulutlu',
    3: 'Bulutlu',
    45: 'Sisli',
    48: 'Kırağılı sis',
    51: 'Hafif çiseleyen yağmur',
    53: 'Orta şiddette çiseleyen yağmur',
    55: 'Yoğun çiseleyen yağmur',
    61: 'Hafif yağmur',
    63: 'Orta şiddette yağmur',
    65: 'Şiddetli yağmur',
    71: 'Hafif kar',
    73: 'Orta şiddette kar',
    75: 'Yoğun kar',
    77: 'Kar taneleri',
    80: 'Hafif sağanak yağış',
    81: 'Orta şiddette sağanak',
    82: 'Şiddetli sağanak',
    85: 'Hafif kar sağanağı',
    86: 'Yoğun kar sağanağı',
    95: 'Gök gürültülü fırtına',
    96: 'Hafif dolu ile gök gürültüsü',
    99: 'Şiddetli dolu ile gök gürültüsü'
  };
  return descriptions[code] || 'Bilinmiyor';
}

// Tools listesi
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'get_weather',
        description: 'Belirtilen şehir için güncel hava durumu bilgisi getirir',
        inputSchema: {
          type: 'object',
          properties: {
            city: {
              type: 'string',
              description: 'Hava durumu sorgulanacak şehir adı (örn: Ankara, Istanbul, Izmir)',
            },
          },
          required: ['city'],
        },
      },
    ],
  };
});

// Tool çağırma
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  
  if (name === 'get_weather') {
    const weatherInfo = await getWeather(args.city);
    return {
      content: [
        {
          type: 'text',
          text:+"Dönen Bilgi:"+ weatherInfo,
        },
      ],
    };
  }
  
  throw new Error(`Bilinmeyen tool: ${name}`);
});

// Server başlatma
async function runServer() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Hava Durumu MCP Sunucusu çalışıyor??...');
}

runServer().catch((error) => {
  console.error('Server hatası:', error);
  process.exit(1);
});