# RoboRadar — India & Kerala Robotics Competitions

A Python desktop UI + full-stack web application + **installable PWA** + **Android Capacitor app bundle** tracking upcoming **robotics competitions** (RoboWars, Autonomous/Line Follower, Drones/UAV, Robotics Olympiads) across **India** and **Kerala**, automatically syncing every **60 seconds**.

## Quick Start
```bash
python main_ui.py
```
This automatically:
1. Starts the 1-minute live robotics aggregator & web server on `http://localhost:4000`
2. Opens the **RoboRadar** web app in your browser (with the **Download App** button)
3. Opens the **RoboRadar** Python desktop window with live All-India & Kerala filtering

Optional flags:
- `python main_ui.py --no-browser` — Launch desktop UI + server without opening a browser tab
- `python main_ui.py --headless` — Run the web server only without the Tkinter window

## Features
- **Robotics Competitions Only**: Focused on RoboWars, Combat Bots, Line Follower, Autonomous Rovers, Drone Racing, WRO, e-Yantra, Technoxian, and Kerala campus robotics fests (NIT Calicut Tathva, CUSAT, CET, IIT Palakkad, KSUM, KITE).
- **1-Minute Live Auto-Updates**: Polls Google News RSS India/Kerala robotics feeds, Unstop Public Robotics API, Devpost Robotics API, and KSUM Kerala portal every 60 seconds.
- **Broad Web Search & Instagram/Facebook API Hooks**: Supports optional `SERPER_API_KEY`, `TAVILY_API_KEY`, `META_GRAPH_ACCESS_TOKEN`, and `APIFY_API_TOKEN`, plus direct Instagram/Facebook hashtag links.
- **Download App Button**: One-click **Install App (PWA)** or **Download Android Project (.zip)** to build an `.apk` in Android Studio.
