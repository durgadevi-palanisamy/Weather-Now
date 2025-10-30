WeatherNow is a simple and fast weather application built with React (Vite) that allows users to search and view the current weather for any city across the world.
It uses the Open-Meteo API, which requires no API key and provides real-time weather updates.

Features

 Search for any city and get instant weather updates
 Displays current temperature, weather condition (with emoji), wind speed, and time
 Recent search memory using local storage
 No API key required — fully free and open-source API
 Modern and clean user interface
 Responsive layout suitable for both desktop and mobile
 Fast build using Vite + React

Clone
git clone https://github.com/your-username/weathernow.git
cd weathernow

installation:
npm install

run:
npm run dev

How the App Works

Enter the city name in the search box (e.g., London, New Delhi, chennai).

Click Search.

The app calls the Open-Meteo Geocoding API to get latitude & longitude.

Then it calls the Open-Meteo Weather API to fetch the current temperature and condition.

The data is displayed in a weather card.

Your recent searches are saved locally for quick access.

Project Structure:
weathernow/
│
├── public/                  # Static files
├── src/
│   ├── App.jsx              # Main React component
│   ├── main.jsx             # Entry file
│   └── index.css            # Styling file
│
├── package.json             # Project dependencies
├── vite.config.js           # Vite configuration
└── README.md                # Project documentation

Screenshot :
![WeatherNow Screenshot]("C:\Users\vasun\OneDrive\Pictures\Saved Pictures\Screenshots\Screenshot Weathernow.png")
