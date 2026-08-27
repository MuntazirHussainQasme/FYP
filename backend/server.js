const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Google Colab ka Live Ngrok URL for Market Scanner
// Sahi tareeqa (aakhir mein /scan-market hona lazmi hai)
const COLAB_SCAN_URL = 'https://aground-item-satchel.ngrok-free.dev/scan-market';
// Test Route
app.get('/', (req, res) => {
  res.send({ message: "FYP Crypto Signal Backend is Running!" });
});

// Multi-Coin AI Market Scanner Route (Node.js -> Google Colab FastAPI)
app.get('/api/market-scanner', async (req, res) => {
  try {
    console.log("Fetching market scan from Colab:", COLAB_SCAN_URL);
    const response = await axios.get(COLAB_SCAN_URL);
    res.json(response.data); // Top coins leaderboard with SHAP reasoning
  } catch (error) {
    console.error("--- DETAILED COLAB COMMUNICATION ERROR ---");
    if (error.response) {
      console.error("Colab Status:", error.response.status);
      console.error("Colab Data:", error.response.data);
    } else {
      console.error("Error Message:", error.message);
    }
    res.status(500).json({ 
      error: "Failed to fetch AI market scan", 
      details: error.message 
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});