import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import axios from 'axios';

function App() {
  const [account, setAccount] = useState('');
  const [balance, setBalance] = useState('');
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(false);
  const [txStatus, setTxStatus] = useState('');

  // 1. Connect MetaMask Wallet (Non-Custodial Client-side)
  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const accounts = await provider.send("eth_requestAccounts", []);
        setAccount(accounts[0]);
        
        const rawBalance = await provider.getBalance(accounts[0]);
        setBalance(ethers.formatEther(rawBalance));
      } catch (error) {
        console.error("Wallet connection failed:", error);
      }
    } else {
      alert("Please install MetaMask!");
    }
  };

  // 2. Fetch Multi-Coin AI Scanner Leaderboard from Node.js Backend
  const fetchMarketScanner = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:5000/api/market-scanner');
      setLeaderboard(response.data);
    } catch (error) {
      console.error("Error fetching market scanner:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarketScanner();
  }, []);

  // 3. Execute Trade via MetaMask (Sepolia Testnet Simulation)
  const executeTrade = async (coin, signal) => {
    if (!window.ethereum) return alert("MetaMask not found!");
    if (!account) return alert("Please connect your wallet first!");
    
    try {
      setTxStatus(`Executing ${signal} order for ${coin} on Sepolia Testnet...`);
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      const tx = await signer.sendTransaction({
        to: account, // Test transaction to self as trade proof
        value: ethers.parseEther("0.0001")
      });

      setTxStatus(`Transaction sent! Hash: ${tx.hash.substring(0, 10)}...`);
      await tx.wait();
      setTxStatus(`✅ Successfully Executed ${signal} for ${coin} on Blockchain!`);
    } catch (error) {
      console.error("Trade execution failed:", error);
      setTxStatus("❌ Trade execution cancelled or failed.");
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <h1 style={styles.title}>⚡ Web3 Multi-Factor AI Crypto Scanner</h1>
        <p style={styles.subtitle}>Automated Win Probability Leaderboard & Decentralized Execution</p>
      </header>

      {/* Wallet Connection Card */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>🔗 Web3 Wallet Dashboard</h3>
        {account ? (
          <div>
            <p><strong>Account:</strong> <span style={styles.highlight}>{account}</span></p>
            <p><strong>Balance:</strong> {parseFloat(balance).toFixed(4)} ETH</p>
            <span style={styles.badgeSuccess}>● Non-Custodial Wallet Connected</span>
          </div>
        ) : (
          <button style={styles.buttonPrimary} onClick={connectWallet}>
            Connect MetaMask
          </button>
        )}
      </div>

      {/* AI Market Scanner Leaderboard */}
      <div style={styles.card}>
        <div style={styles.flexRow}>
          <h3 style={styles.cardTitle}>📊 Top Market Opportunities Leaderboard (20+ Assets)</h3>
          <button style={styles.buttonSecondary} onClick={fetchMarketScanner}>
            🔄 Refresh Market Scan
          </button>
        </div>

        {loading ? (
          <p style={{ color: '#38bdf8', marginTop: '20px', textAlign: 'center' }}>
            Scanning market assets via Google Colab FinBERT & Historical Fusion Engine...
          </p>
        ) : (
          <div style={styles.tableContainer}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHeaderRow}>
                  <th style={styles.th}>Asset</th>
                  <th style={styles.th}>AI Signal</th>
                  <th style={styles.th}>Win Probability</th>
                  <th style={styles.th}>Historical Win Rate (2Y)</th>
                  <th style={styles.th}>Explainable Reasoning</th>
                  <th style={styles.th}>Action</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((item, index) => (
                  <tr key={index} style={styles.tableRow}>
                    <td style={styles.td}><strong>{item.coin}</strong></td>
                    <td style={styles.td}>
                      <span style={item.signal === 'BUY' ? styles.buyBadge : item.signal === 'SELL' ? styles.sellBadge : styles.holdBadge}>
                        {item.signal}
                      </span>
                    </td>
                    <td style={styles.td}><span style={styles.highlight}>{item.confidence}</span></td>
                    <td style={styles.td}>{item.historicalAccuracy}</td>
                    <td style={styles.td}><small style={{ color: '#94a3b8' }}>{item.reasoning}</small></td>
                    <td style={styles.td}>
                      <button 
                        style={account ? styles.tableButton : styles.buttonDisabled}
                        onClick={() => executeTrade(item.coin, item.signal)}
                        disabled={!account}
                      >
                        Trade
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {txStatus && <p style={styles.txStatus}>{txStatus}</p>}
      </div>
    </div>
  );
}

// Professional Dark Crypto Theme Styles
const styles = {
  container: {
    backgroundColor: '#0f172a',
    color: '#f8fafc',
    minHeight: '100vh',
    padding: '30px',
    fontFamily: "'Inter', sans-serif",
  },
  header: {
    textAlign: 'center',
    marginBottom: '30px',
  },
  title: {
    fontSize: '2.2rem',
    color: '#38bdf8',
    marginBottom: '5px',
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: '1rem',
  },
  card: {
    backgroundColor: '#1e293b',
    border: '1px solid #334155',
    borderRadius: '12px',
    padding: '25px',
    marginBottom: '20px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  },
  cardTitle: {
    fontSize: '1.25rem',
    color: '#e2e8f0',
  },
  highlight: {
    color: '#38bdf8',
    fontFamily: 'monospace',
    fontWeight: 'bold',
  },
  badgeSuccess: {
    display: 'inline-block',
    marginTop: '10px',
    backgroundColor: '#065f46',
    color: '#34d399',
    padding: '4px 10px',
    borderRadius: '20px',
    fontSize: '0.85rem',
  },
  buttonPrimary: {
    backgroundColor: '#2563eb',
    color: '#fff',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
  buttonSecondary: {
    backgroundColor: '#475569',
    color: '#fff',
    border: 'none',
    padding: '8px 15px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
  buttonDisabled: {
    backgroundColor: '#334155',
    color: '#64748b',
    border: 'none',
    padding: '6px 12px',
    borderRadius: '6px',
    cursor: 'not-allowed',
    fontSize: '0.85rem',
  },
  tableContainer: {
    overflowX: 'auto',
    marginTop: '20px',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
  },
  tableHeaderRow: {
    borderBottom: '2px solid #334155',
    color: '#94a3b8',
    fontSize: '0.9rem',
  },
  th: {
    padding: '12px',
  },
  td: {
    padding: '12px',
    borderBottom: '1px solid #334155',
    fontSize: '0.95rem',
  },
  tableRow: {
    transition: 'background 0.2s',
  },
  buyBadge: {
    backgroundColor: '#065f46',
    color: '#34d399',
    padding: '4px 8px',
    borderRadius: '4px',
    fontWeight: 'bold',
    fontSize: '0.85rem',
  },
  sellBadge: {
    backgroundColor: '#7f1d1d',
    color: '#f87171',
    padding: '4px 8px',
    borderRadius: '4px',
    fontWeight: 'bold',
    fontSize: '0.85rem',
  },
  holdBadge: {
    backgroundColor: '#78350f',
    color: '#fbbf24',
    padding: '4px 8px',
    borderRadius: '4px',
    fontWeight: 'bold',
    fontSize: '0.85rem',
  },
  tableButton: {
    backgroundColor: '#059669',
    color: '#fff',
    border: 'none',
    padding: '6px 14px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '0.85rem',
  },
  flexRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '15px',
  },
  txStatus: {
    marginTop: '15px',
    fontSize: '0.95rem',
    color: '#fbbf24',
    fontFamily: 'monospace',
  }
};

export default App;