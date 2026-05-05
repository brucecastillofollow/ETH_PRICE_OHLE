const MEXC_URL =
  "https://www.mexc.com/api/platform/spot/kline/web/kline/query";
const BACKEND_BULK_URL = "http://localhost:4000/api/records/bulk";
const SYMBOL_ID = "8ed9a7fe648142039edd564d55ac7bb7";
const INTERVAL = "Min1";
const WINDOW_SECONDS = 2000 * 60;

const fromInput = document.getElementById("from");
const toInput = document.getElementById("to");
const startButton = document.getElementById("startButton");
const statusEl = document.getElementById("status");
const currentTimestampEl = document.getElementById("currentTimestamp");

const toUtcInputString = (date) => {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  const hours = String(date.getUTCHours()).padStart(2, "0");
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

const setDefaultDateRange = () => {
  const now = new Date();
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  fromInput.value = toUtcInputString(oneDayAgo);
  toInput.value = toUtcInputString(now);
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getRandomInt = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const parseUtcInputToSeconds = (value) => {
  // datetime-local has no timezone; treat it as UTC explicitly.
  const iso = `${value}:00Z`;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return Math.floor(date.getTime() / 1000);
};

const updateCurrentTimestamp = () => {
  const nowSeconds = Math.floor(Date.now() / 1000);
  currentTimestampEl.textContent = `Current timestamp (UTC+0): ${nowSeconds}`;
};

const buildMexcUrl = (start, end) => {
  const params = new URLSearchParams({
    end: String(end),
    interval: INTERVAL,
    openPriceMode: "LAST_CLOSE",
    start: String(start),
    symbolId: SYMBOL_ID,
  });
  return `${MEXC_URL}?${params.toString()}`;
};

const sendBatchToBackend = async (candles) => {
  const response = await fetch(BACKEND_BULK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: candles }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Backend error: ${text}`);
  }
};

const run = async () => {
  const fromTs = parseUtcInputToSeconds(fromInput.value);
  const toTs = parseUtcInputToSeconds(toInput.value);

  if (!fromTs || !toTs || fromTs >= toTs) {
    statusEl.textContent = "Status: Invalid FROM/TO dates.";
    return;
  }

  startButton.disabled = true;
  let start = fromTs;
  let totalInserted = 0;

  try {
    while (start < toTs) {
      const end = Math.min(start + WINDOW_SECONDS, toTs);
      const mexcUrl = buildMexcUrl(start, end);
      statusEl.textContent = `Status: Fetching start=${start}, end=${end}`;

      const response = await fetch(mexcUrl);
      if (!response.ok) {
        throw new Error(`MEXC response status ${response.status}`);
      }

      const payload = await response.json();
      const candles = Array.isArray(payload.data) ? payload.data : [];

      if (candles.length > 0) {
        await sendBatchToBackend(candles);
        totalInserted += candles.length;
      }

      start = end;
      const waitSeconds = getRandomInt(1, 5);
      statusEl.textContent = `Status: Inserted=${totalInserted}. Sleeping ${waitSeconds}s`;
      await sleep(waitSeconds * 1000);
    }

    statusEl.textContent = `Status: Done. Total inserted=${totalInserted}`;
  } catch (error) {
    statusEl.textContent = `Status: Failed - ${error.message}`;
  } finally {
    startButton.disabled = false;
  }
};

setDefaultDateRange();
updateCurrentTimestamp();
setInterval(updateCurrentTimestamp, 1000);
startButton.addEventListener("click", run);
