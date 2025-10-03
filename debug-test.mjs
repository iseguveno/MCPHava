// debug-test.mjs
import fetch from 'node-fetch';

async function testWeatherAPI() {
  try {
    console.log('🔍 Geocoding test ediliyor...');
    
    const geoResponse = await fetch(
      'https://geocoding-api.open-meteo.com/v1/search?name=Ankara&count=1&language=tr&format=json'
    );
    const geoData = await geoResponse.json();
    console.log('✅ Geocoding başarılı:', geoData);
    
    if (geoData.results && geoData.results.length > 0) {
      const { latitude, longitude, name } = geoData.results[0];
      console.log(`\n🌍 Şehir: ${name}, Konum: ${latitude}, ${longitude}`);
      
      console.log('\n🔍 Hava durumu test ediliyor...');
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`
      );
      const weatherData = await weatherResponse.json();
      console.log('✅ Hava durumu başarılı:', weatherData);
      
      console.log('\n📊 Sonuç:');
      console.log(`Sıcaklık: ${weatherData.current.temperature_2m}°C`);
      console.log(`Nem: ${weatherData.current.relative_humidity_2m}%`);
      console.log(`Rüzgar: ${weatherData.current.wind_speed_10m} km/s`);
    }
    
  } catch (error) {
    console.error('❌ Hata:', error.message);
  }
}

testWeatherAPI();