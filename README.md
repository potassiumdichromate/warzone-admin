# Warzone Admin Panel

A simple internal admin tool for managing player gun data. No login — access is by URL only.

---

## Setup

```bash
npm install
npm run dev
```

Opens at **http://localhost:5173**

---

## Features

### 1. Fix Shooting
Fixes the bug where guns above level 1 cause shooting to stop working.

- Paste the player's wallet address
- Click **Fix Shooting**
- Fetches player data, resets **all owned guns** to `level: 1`, and saves back

### 2. Give Gun
Manually grants a gun to a player (use when an in-app purchase is deducted but gun wasn't received).

- Paste the player's wallet address
- Select the gun from the scrollable list
- Click **Give `<Gun Name>`**
- Fetches player data, adds/overwrites the gun with `level: 1, ammo: 100000, isNew: false`, and saves back

---

## Guns

| Name         | ID |
|--------------|----|
| Shotgun      | 4  |
| Bullpup      | 6  |
| ScarH        | 2  |
| Sniper Rifle | 7  |
| Tesla Mini   | 8  |
| AWP          | 3  |

---

## API

| Action      | Method | URL                                                              |
|-------------|--------|------------------------------------------------------------------|
| Get player  | GET    | `https://api.warzonewarriors.xyz/warzone/?walletAddress=<addr>` |
| Save player | POST   | `https://api.warzonewarriors.xyz/warzone/`                      |

POST body always includes `walletAddress` + the fields being updated.

---

## Gun Data Format

Every gun entry saved always uses:

```json
{ "id": <gunId>, "level": 1, "ammo": 100000, "isNew": false }
```
