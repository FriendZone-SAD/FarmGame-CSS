import { reactive, computed } from "vue";
import { WEATHERS } from "../data/weather";
import farmBg from '../assets/FarmBg.png'
import droughtBg from '../assets/droughtBg.png'
import rainyBg from '../assets/rainyBg.png';
import stormyBg from '../assets/stormyBg.png'

// สภาวะสภาพอากาศทั้งหมด - เก็บสภาพอากาศปัจจุบันและเวลาที่เปลี่ยนแปลง
const weatherState = reactive({
  currentWeather: "sunny",
  weatherChangedAt: Date.now(),
});

// ดึงค่าตัวคูณการเติบโตตามสภาพอากาศ (0.5 - 1.2x)
// sunny: 1.0x | rainy: 1.2x | drought: 0.7x | storm: 0.5x
function getWeatherMultiplier() {
  const weather = WEATHERS.find(w => w.id === weatherState.currentWeather);
  return weather ? weather.multiplier : 1.0;
}

// ดึงข้อมูลสภาพอากาศแบบเต็ม (emoji, ชื่อ, คำอธิบาย, multiplier)
function getWeatherInfo() {
  return WEATHERS.find(w => w.id === weatherState.currentWeather) || WEATHERS[0];
}

// เปลี่ยนสภาพอากาศเป็นแบบสุ่ม (เรียกเมื่อผ่านเวลา 24 ชั่วโมง)
function changeWeather() {
  const randomWeather = WEATHERS[Math.floor(Math.random() * WEATHERS.length)];
  weatherState.currentWeather = randomWeather.id;
  weatherState.weatherChangedAt = Date.now();
}

// ตรวจสอบและอัปเดตสภาพอากาศ (เรียกทุกๆ ติก เพื่อให้เปลี่ยนอากาศทุก 5 นาที)
function checkAndUpdateWeather() {
  const now = Date.now();
  const timeSinceChange = now - weatherState.weatherChangedAt;

  // ถ้าผ่านไป 5 นาที ให้เปลี่ยนสภาพอากาศ
  if (timeSinceChange > 5 * 60 * 1000) {
    changeWeather();
  }
}

// โหลดข้อมูลสภาพอากาศจาก localStorage
function loadWeather(savedData) {
  if (savedData?.currentWeather) {
    weatherState.currentWeather = savedData.currentWeather;
  }
  if (savedData?.weatherChangedAt) {
    weatherState.weatherChangedAt = savedData.weatherChangedAt;
  }
}

// ส่งออกข้อมูลสภาพอากาศสำหรับบันทึกลง localStorage
function exportWeather() {
  return {
    currentWeather: weatherState.currentWeather,
    weatherChangedAt: weatherState.weatherChangedAt,
  };
}

// ส่งคืนภาพพื้นหลังตามสภาพอากาศปัจจุบัน
const backgroundImage = computed(() => {
  switch (weatherState.currentWeather) {
    case 'drought':
      return droughtBg
    case 'rainy':
      return rainyBg
    case 'storm':
      return stormyBg
    default:
      return farmBg
  }
})

export function useWeatherStore() {
  return {
    weatherState,
    getWeatherMultiplier,
    getWeatherInfo,
    changeWeather,
    checkAndUpdateWeather,
    loadWeather,
    exportWeather,
    backgroundImage,
  };
}