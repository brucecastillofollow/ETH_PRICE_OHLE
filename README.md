# ETH_PRICE_OHLE

Full Node.js project with:
- `backend` (Express + PostgreSQL)
- `frontend` (React)
- `extension` (HTML/CSS/JavaScript browser extension popup)

## 1) Backend setup

1. Copy `backend/.env.example` to `backend/.env`
2. Update PostgreSQL credentials in `backend/.env`
3. Start backend:

```bash
cd backend
npm install
npm run dev
```

Backend starts at `http://localhost:4000`.

### Backend API
- `GET /api/health` - health check
- `GET /api/records/count` - total records in `candles` table
- `POST /api/records/bulk` - inserts all candle elements from `{ data: [...] }`

## 2) Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173` and shows the count from backend.

## 3) Extension setup

1. Open Chromium/Chrome extensions page
2. Enable developer mode
3. Choose **Load unpacked**
4. Select the `extension` directory

Extension popup behavior:
- Shows default `FROM` and `TO` date (UTC)
- Shows current timestamp in UTC+0
- On **Start**:
  - Converts `FROM` and `TO` to UNIX seconds
  - Requests MEXC API in 2000-minute windows:
    - `start = FROM`
    - `end = start + 2000*60` (capped at TO)
  - Sends every returned candle element to backend `/api/records/bulk`
  - Sets `start = previous end` and repeats until TO
  - Sleeps randomly 1-5 seconds between requests
