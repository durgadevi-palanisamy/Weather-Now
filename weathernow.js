
import React, { useState, useEffect } from "react";

const styles = `
  .app { font-family: Inter, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial; max-width:700px; margin:40px auto; padding:20px; border-radius:12px; box-shadow:0 6px 22px rgba(2,6,23,0.08);} 
  .header{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
  .title{font-size:20px;font-weight:700}
  .form{display:flex;gap:8px;margin-bottom:12px}
  input[type=text]{flex:1;padding:10px;border-radius:8px;border:1px solid #ddd}
  button{padding:10px 14px;border-radius:8px;border:none;background:#111;color:#fff;cursor:pointer}
  .card{padding:16px;border-radius:10px;background:#f8fafc;border:1px solid #eee}
  .muted{color:#555;font-size:13px}
  .row{display:flex;gap:12px;align-items:center}
  .chip{background:#eef2ff;padding:6px 8px;border-radius:999px;font-weight:600}
  .error{color:#b91c1c}
  .recent{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
  .recent button{background:#fff;border:1px solid #ddd;padding:6px 8px;border-radius:8px;cursor:pointer}
`;

const weatherCodeMap = {
  0: {desc: "Clear sky", emoji: "☀️"},
  1: {desc: "Mainly clear", emoji: "🌤"},
  2: {desc: "Partly cloudy", emoji: "⛅"},
  3: {desc: "Overcast", emoji: "☁️"},
  45: {desc: "Fog", emoji: "🌫"},
  48: {desc: "Depositing rime fog", emoji: "🌫️"},
  51: {desc: "Light drizzle", emoji: "🌦"},
  53: {desc: "Moderate drizzle", emoji: "🌦"},
  55: {desc: "Dense drizzle", emoji: "🌧"},
  56: {desc: "Freezing light drizzle", emoji: "🥶"},
  57: {desc: "Freezing heavy drizzle", emoji: "🥶"},
  61: {desc: "Slight rain", emoji: "🌧"},
  63: {desc: "Moderate rain", emoji: "🌧"},
  65: {desc: "Heavy rain", emoji: "⛈"},
  66: {desc: "Freezing light rain", emoji: "🥶"},
  67: {desc: "Freezing heavy rain", emoji: "🥶"},
  71: {desc: "Slight snow", emoji: "🌨"},
  73: {desc: "Moderate snow", emoji: "🌨"},
  75: {desc: "Heavy snow", emoji: "❄️"},
  80: {desc: "Rain showers", emoji: "🌦"},
  81: {desc: "Moderate rain showers", emoji: "🌧"},
  82: {desc: "Violent rain showers", emoji: "⛈"},
  95: {desc: "Thunderstorm", emoji: "⚡"},
};

export default function App() {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [weather, setWeather] = useState(null);
  const [place, setPlace] = useState(null);
  const [recent, setRecent] = useState(() => {
    try { return JSON.parse(localStorage.getItem("wn_recent")) || []; } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem("wn_recent", JSON.stringify(recent));
  }, [recent]);

  async function getCoordsForCity(city) {
   
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=5&language=en&format=json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch geocoding");
    const data = await res.json();
    if (!data.results || data.results.length === 0) throw new Error("No city found");
    return data.results[0];
  }

  async function fetchWeatherForCity(cityName) {
    setError(null);
    setLoading(true);
    setWeather(null);
    try {
      const place = await getCoordsForCity(cityName);
      setPlace(place);
      const lat = place.latitude;
      const lon = place.longitude;
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&timezone=auto`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch weather");
      const data = await res.json();
      if (!data.current_weather) throw new Error("No current weather available");
      setWeather(data.current_weather);
      // update recents
      setRecent(prev => {
        const updated = [cityName, ...prev.filter(p=>p.toLowerCase()!==cityName.toLowerCase())].slice(0,6);
        return updated;
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!q.trim()) return setError("Please enter a city name");
    fetchWeatherForCity(q.trim());
  }

  function useRecentCity(name) {
    setQ(name);
    fetchWeatherForCity(name);
  }

  return (
    <div className="app">
      <style>{styles}</style>
      <div className="header">
        <div>
          <div className="title">Weather Now — Quick city weather (Open-Meteo)</div>
          <div className="muted">Built for Jamie — Outdoor enthusiast. Fast, no-auth API.</div>
        </div>
        <div className="chip">No API key</div>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Enter city (e.g., New Delhi, London)"
          value={q}
          onChange={(e)=>{setQ(e.target.value); setError(null);}}
        />
        <button type="submit" disabled={loading}>{loading? 'Searching...':'Search'}</button>
      </form>

      {error && <div className="error">{error}</div>}

      {recent.length>0 && (
        <div className="muted">Recent searches:
          <div className="recent">
            {recent.map((r)=> (
              <button key={r} onClick={()=>useRecentCity(r)}>{r}</button>
            ))}
          </div>
        </div>
      )}

      <div style={{marginTop:12}}>
        {loading && <div className="card">Loading…</div>}

        {weather && place && (
          <div className="card">
            <div className="row" style={{justifyContent:'space-between'}}>
              <div>
                <div style={{fontSize:18,fontWeight:700}}>{place.name}{place.country?`, ${place.country}`:''}</div>
                <div className="muted">Lat {place.latitude.toFixed(2)} • Lon {place.longitude.toFixed(2)} • Timezone: {place.timezone}</div>
              </div>
              <div style={{textAlign:'right'}}>
                <div style={{fontSize:28,fontWeight:800}}>{Math.round(weather.temperature)}°C</div>
                <div className="muted">Feels like: N/A • Wind {weather.windspeed} km/h</div>
              </div>
            </div>

            <hr style={{margin:'12px 0',border:'none',borderTop:'1px solid #eee'}} />

            <div className="row">
              <div style={{flex:1}}>
                <div style={{fontWeight:700}}>Conditions</div>
                <div className="muted">{weatherCodeMap[weather.weathercode]?.emoji || '🌤'} {weatherCodeMap[weather.weathercode]?.desc || ('Code '+weather.weathercode)}</div>
              </div>
              <div style={{textAlign:'right'}}>
                <div className="muted">Observation time</div>
                <div style={{fontWeight:700}}>{weather.time}</div>
              </div>
            </div>

            <div style={{marginTop:12}} className="muted">Tip: Try city names with country if ambiguous (e.g., "Springfield, US").</div>
          </div>
        )}
      </div>

      <div style={{marginTop:14}} className="muted">Project notes: Uses Open‑Meteo Geocoding and Forecast APIs (no auth). Designed to be small and easy to deploy on CodeSandbox/StackBlitz/Vercel.</div>

    </div>
  );
}

