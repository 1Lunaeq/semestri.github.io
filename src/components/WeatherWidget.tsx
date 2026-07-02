import { useState, useEffect } from "react";
import { 
  Cloud, 
  CloudSun, 
  Sun, 
  CloudRain, 
  CloudSnow, 
  CloudLightning, 
  CloudFog, 
  CloudDrizzle,
  Loader2
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const DEFAULT_LAT = 40.7128;
const DEFAULT_LON = -74.0060;
const DEFAULT_NAME = "New York";

function getWeatherInfo(code: number) {
  if (code === 0) return { cond: "Sunny", Icon: Sun };
  if (code >= 1 && code <= 3) return { cond: "Partly Cloudy", Icon: CloudSun };
  if (code === 45 || code === 48) return { cond: "Foggy", Icon: CloudFog };
  if (code >= 51 && code <= 55) return { cond: "Drizzle", Icon: CloudDrizzle };
  if (code >= 56 && code <= 57) return { cond: "Freezing Drizzle", Icon: CloudSnow };
  if (code >= 61 && code <= 65) return { cond: "Rainy", Icon: CloudRain };
  if (code >= 66 && code <= 67) return { cond: "Freezing Rain", Icon: CloudRain };
  if (code >= 71 && code <= 77) return { cond: "Snowy", Icon: CloudSnow };
  if (code >= 80 && code <= 82) return { cond: "Showers", Icon: CloudRain };
  if (code >= 85 && code <= 86) return { cond: "Snow Showers", Icon: CloudSnow };
  if (code >= 95 && code <= 99) return { cond: "Thunderstorm", Icon: CloudLightning };
  return { cond: "Cloudy", Icon: Cloud };
}

interface ForecastItem {
  day: string;
  maxTemp: number;
  minTemp: number;
  cond: string;
  Icon: React.ComponentType<any>;
}

export function WeatherWidget() {
  const [lat, setLat] = useState<number>(DEFAULT_LAT);
  const [lon, setLon] = useState<number>(DEFAULT_LON);
  const [locationName, setLocationName] = useState<string>(DEFAULT_NAME);
  const [temp, setTemp] = useState<number>(10);
  const [cond, setCond] = useState<string>("Cloudy");
  const [weatherCode, setWeatherCode] = useState<number>(3);
  const [forecast, setForecast] = useState<ForecastItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [unit, setUnit] = useState<'C' | 'F'>('C');

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLat(position.coords.latitude);
          setLon(position.coords.longitude);
        },
        (error) => {
          console.warn("Geolocation access denied or unavailable, using fallback location", error);
          fetchWeatherData(DEFAULT_LAT, DEFAULT_LON);
        }
      );
    } else {
      fetchWeatherData(DEFAULT_LAT, DEFAULT_LON);
    }
  }, []);

  useEffect(() => {
    fetchWeatherData(lat, lon);
  }, [lat, lon]);

  const fetchWeatherData = async (latitude: number, longitude: number) => {
    setLoading(true);
    try {
      // 1. Fetch location name via BigDataCloud API
      try {
        const geoResponse = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
        );
        if (geoResponse.ok) {
          const geoData = await geoResponse.json();
          const city = geoData.city || geoData.locality || geoData.principalSubdivision || "On Location";
          setLocationName(city);
        }
      } catch (e) {
        console.error("Error fetching location name", e);
      }

      // 2. Fetch weather forecast from Open-Meteo
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`
      );
      
      if (weatherResponse.ok) {
        const weatherData = await weatherResponse.json();
        
        // Current Weather
        const currentTemp = weatherData.current.temperature_2m;
        const currentCode = weatherData.current.weather_code;
        setTemp(currentTemp);
        setWeatherCode(currentCode);
        setCond(getWeatherInfo(currentCode).cond);

        // Forecast
        const daily = weatherData.daily;
        if (daily && daily.time) {
          const parsedForecast: ForecastItem[] = daily.time.slice(0, 4).map((timeStr: string, idx: number) => {
            const code = daily.weather_code[idx];
            const { cond, Icon } = getWeatherInfo(code);
            return {
              day: idx === 0 ? "Today" : new Date(timeStr).toLocaleDateString("en-US", { weekday: "short" }),
              maxTemp: daily.temperature_2m_max[idx],
              minTemp: daily.temperature_2m_min[idx],
              cond,
              Icon
            };
          });
          setForecast(parsedForecast);
        }
      }
    } catch (error) {
      console.error("Error fetching weather data", error);
    } finally {
      setLoading(false);
    }
  };

  const convert = (tempC: number) => {
    return unit === 'F' ? Math.round((tempC * 9/5) + 32) : Math.round(tempC);
  };

  const { Icon: WeatherIcon } = getWeatherInfo(weatherCode);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="flex items-center gap-2 rounded-full px-3 py-2 transition hover:bg-black/5 active:scale-95">
          {loading ? (
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          ) : (
            <WeatherIcon className="h-6 w-6" strokeWidth={1.5} />
          )}
          <div className="text-right leading-none">
            <div className="text-lg font-semibold">
              {loading ? "..." : `${convert(temp)}°`}
            </div>
            <div className="text-xs text-muted-foreground truncate max-w-[80px]">
              {loading ? "Locating..." : cond}
            </div>
          </div>
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 rounded-3xl border-border/40 p-3">
        <div className="flex items-center justify-between mb-3 px-1 border-b border-border/20 pb-2">
          <div className="text-xs font-semibold text-muted-foreground truncate max-w-[130px]" title={locationName}>
            📍 {locationName}
          </div>
          <button 
            onClick={() => setUnit(unit === 'C' ? 'F' : 'C')}
            className="text-[10px] bg-muted hover:bg-muted-foreground/10 px-2 py-0.5 rounded-full transition font-medium cursor-pointer"
          >
            Use °{unit === 'C' ? 'F' : 'C'}
          </button>
        </div>
        
        {loading ? (
          <div className="flex flex-col items-center justify-center py-6 text-muted-foreground gap-2">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span className="text-xs font-medium">Fetching local weather...</span>
          </div>
        ) : (
          <div>
            <div className="text-xs font-semibold mb-2 px-1 text-muted-foreground">4-day forecast</div>
            <ul className="space-y-1">
              {forecast.map((f) => (
                <li key={f.day} className="flex items-center justify-between rounded-xl px-2 py-1.5 hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-2">
                    <f.Icon className="h-5 w-5 text-foreground/80" strokeWidth={1.5} />
                    <span className="text-sm font-medium">{f.day}</span>
                  </div>
                  <div className="text-sm flex items-center gap-1.5">
                    <span className="font-semibold">{convert(f.maxTemp)}°</span>
                    <span className="text-muted-foreground text-xs">{convert(f.minTemp)}°</span>
                    <span className="text-muted-foreground/60 text-xs ml-1 max-w-[60px] truncate" title={f.cond}>
                      {f.cond}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}