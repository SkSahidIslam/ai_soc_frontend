import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';

// ==========================================
// CONFIGURATION (UPDATE THIS FOR DEPLOYMENT)
// ==========================================

const API_BASE_URL = 'https://ai-soc-backend-u13n.onrender.com';

// ==========================================
// 0. GLOBAL SCAN CONTEXT 
// ==========================================
const ScanContext = createContext();

export const useScanContext = () => useContext(ScanContext);

export const ScanProvider = ({ children }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [scanLogs, setScanLogs] = useState(["[SYSTEM] Matrix initialized. Awaiting commands..."]);
  const [metrics, setMetrics] = useState({ scanned: 0, threats: 0 });
  const abortControllerRef = useRef(null);

  const addLog = (message) => {
    const timestamp = new Date().toLocaleTimeString();
    const newEntry = `[${timestamp}] ${message}`;
    setScanLogs((prev) => [newEntry, ...prev.slice(0, 14)]);
  };

  const startScan = async () => {
    if (isScanning) return;
    
    setIsScanning(true);
    setScanResult(null);
    addLog("Injecting encrypted sockets into target endpoints...");
    
    abortControllerRef.current = new AbortController();
    
    try {
      const res = await fetch(`${API_BASE_URL}/scan-inbox`, {
        signal: abortControllerRef.current.signal
      });
      const data = await res.json();
      
      if (!res.ok) {
        setScanResult(data.detail);
        addLog(`❌ Handshake failed: ${data.detail}`);
      } else {
        setScanResult(data.message);
        addLog(`Target sweep successful: ${data.message}`);
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        setScanResult("Scan aborted by operator interface command.");
        addLog("⚠️ [SYSTEM ALERT] Operational scan lifecycle manually terminated.");
      } else {
        setScanResult("System Error: Host Unreachable.");
        addLog("❌ Node refusal. Check uplink routing.");
      }
    } finally {
      setIsScanning(false);
      abortControllerRef.current = null;
    }
  };

  const stopScan = async () => {
    try {
      await fetch(`${API_BASE_URL}/stop-scan`, { method: 'POST' });
    } catch (e) {
      addLog("❌ Failed to send abort signal to backend.");
    }
    
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    addLog("🛑 Operator requested scan termination.");
    setIsScanning(false);
  };

  const executeTriage = async (formData) => {
      addLog(`Initiating neural net classification against payload: ${formData.sender}`);
      try {
        const response = await fetch(`${API_BASE_URL}/triage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        const data = await response.json();
        
        setMetrics(prev => ({
          scanned: prev.scanned + 1,
          threats: data.threat_category !== 'Safe/Spam' ? prev.threats + 1 : prev.threats
        }));
        addLog(`Analysis complete. Threat Vector: ${data.threat_category}`);
        return data;
      } catch (error) {
        addLog(`❌ Critical Exception: AI inference node unreachable.`);
        return { error: "Connection to AI-SOC Engine failed." };
      }
  };

  return (
    <ScanContext.Provider value={{ 
        isScanning, scanResult, scanLogs, startScan, stopScan, addLog, executeTriage, metrics 
    }}>
      {children}
    </ScanContext.Provider>
  );
};

// ==========================================
// 0.1 CUSTOM CSS ANIMATIONS
// ==========================================
const CyberStyles = () => (
  <style>{`
    .radar-sweep {
      width: 100%;
      height: 150px;
      background: linear-gradient(to bottom, rgba(59,130,246,0) 0%, rgba(59,130,246,0.05) 50%, rgba(59,130,246,0.2) 100%);
      position: absolute;
      top: -150px;
      animation: sweep 6s linear infinite;
      pointer-events: none;
      z-index: 1;
      border-bottom: 1px solid rgba(59,130,246,0.3);
    }
    @keyframes sweep {
      0% { top: -150px; }
      100% { top: 100vh; }
    }
    .crt-overlay {
      background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06));
      background-size: 100% 3px, 3px 100%;
      pointer-events: none;
      z-index: 50;
    }
    .radar-pulse {
      box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.7);
      animation: radar-pulse 2s infinite cubic-bezier(0.66, 0, 0, 1);
    }
    @keyframes radar-pulse {
      100% { box-shadow: 0 0 0 15px rgba(52, 211, 153, 0); }
    }
    .glitch-text:hover {
      animation: glitch 0.2s linear infinite;
    }
    @keyframes glitch {
      0% { transform: translate(0) }
      20% { transform: translate(-2px, 2px) }
      40% { transform: translate(-2px, -2px) }
      60% { transform: translate(2px, 2px) }
      80% { transform: translate(2px, -2px) }
      100% { transform: translate(0) }
    }
  `}</style>
);

// ==========================================
// 0.5 TACTICAL CREDENTIAL BADGE
// ==========================================
const CredentialBadge = ({ password }) => {
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = (e) => {
    e.stopPropagation(); 
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!revealed) {
    return (
      <button 
        onClick={() => setRevealed(true)} 
        className="px-2.5 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:border-emerald-400/50 rounded text-[10px] uppercase font-black tracking-widest transition-all cursor-pointer flex items-center gap-1.5 shadow-[0_0_10px_rgba(16,185,129,0.1)]"
      >
        <span>SECURED</span> <span className="text-xs">🔒</span>
      </button>
    );
  }

  return (
    <div 
      onClick={() => setRevealed(false)} 
      className="flex items-center justify-between min-w-[160px] px-2.5 py-1 bg-amber-500/10 border border-amber-500/50 rounded cursor-pointer group transition-all shadow-[0_0_15px_rgba(245,158,11,0.2)]"
      title="Click to hide"
    >
      <span className="text-[11px] font-mono text-amber-400 tracking-[0.15em] font-bold">
        {copied ? "COPIED ✅" : password}
      </span>
      {!copied && (
        <button 
          onClick={handleCopy} 
          className="text-amber-500/70 hover:text-white transition-colors ml-2"
        >
          📋
        </button>
      )}
    </div>
  );
};

// ==========================================
// 0.6 POP-UP COMPONENTS
// ==========================================
const Toast = ({ show, message, type }) => {
  if (!show) return null;
  const color = type === 'error' ? 'border-rose-500 text-rose-400 bg-rose-950/90 shadow-[0_0_20px_rgba(244,63,94,0.4)]' : 'border-emerald-500 text-emerald-400 bg-emerald-950/90 shadow-[0_0_20px_rgba(16,185,129,0.4)]';
  return (
    <div className={`fixed top-24 right-6 z-[100] px-6 py-4 rounded-xl border-2 ${color} animate-fade-in`}>
      <p className="text-xs font-bold uppercase tracking-widest">{message}</p>
    </div>
  );
};

const ConfirmModal = ({ show, message, onConfirm, onCancel }) => {
  if (!show) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#03050a]/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-700 p-8 rounded-2xl max-w-sm w-full text-center shadow-[0_0_50px_rgba(0,0,0,0.8)]">
        <div className="w-16 h-16 bg-rose-500/10 border border-rose-500/30 rounded-full mx-auto mb-6 flex items-center justify-center">
          <span className="text-2xl drop-shadow-[0_0_5px_rgba(244,63,94,0.8)]">⚠️</span>
        </div>
        <h3 className="text-white font-black uppercase tracking-widest mb-4">Verification Required</h3>
        <p className="text-slate-400 text-sm mb-8 leading-relaxed whitespace-pre-wrap text-left bg-slate-950/50 p-4 rounded-xl border border-slate-800">{message}</p>
        <div className="flex gap-4 justify-center">
          <button onClick={onCancel} className="px-6 py-3 bg-slate-800 text-white rounded-lg hover:bg-slate-700 font-bold uppercase text-[10px] tracking-widest transition-all">Close</button>
          {onConfirm && (
            <button onClick={onConfirm} className="px-6 py-3 bg-rose-600 text-white rounded-lg hover:bg-rose-500 font-bold uppercase text-[10px] tracking-widest shadow-[0_0_15px_rgba(225,29,72,0.4)] transition-all">Confirm</button>
          )}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 1. PUBLIC TRIAGE PORTAL
// ==========================================
function TriagePortal() {
  const [formData, setFormData] = useState({ sender: '', subject: '', body: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const { isScanning, scanResult, scanLogs, startScan, stopScan, executeTriage, metrics } = useScanContext();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    const data = await executeTriage(formData);
    setResult(data);
    setLoading(false);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 relative z-10">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        <div className="bg-slate-950/80 backdrop-blur-xl border-t-2 border-blue-500 p-5 rounded-b-xl shadow-[0_10px_30px_rgba(0,0,0,0.5)] relative overflow-hidden group">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.15),transparent)]"></div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">Total Scans</span>
          <span className="text-5xl font-black text-white mt-1 block font-mono tracking-tighter drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">{metrics.scanned}</span>
        </div>
        <div className="bg-slate-950/80 backdrop-blur-xl border-t-2 border-rose-500 p-5 rounded-b-xl shadow-[0_10px_30px_rgba(0,0,0,0.5)] relative overflow-hidden group">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(244,63,94,0.15),transparent)]"></div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">Threats Mitigated</span>
          <span className="text-5xl font-black text-rose-500 mt-1 block font-mono tracking-tighter drop-shadow-[0_0_10px_rgba(244,63,94,0.5)]">{metrics.threats}</span>
        </div>
        <div className="bg-slate-950/80 backdrop-blur-xl border-t-2 border-amber-500 p-5 rounded-b-xl shadow-[0_10px_30px_rgba(0,0,0,0.5)] relative overflow-hidden group col-span-2 md:col-span-1">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(245,158,11,0.15),transparent)]"></div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">Server Uplink</span>
          <span className="text-xl font-bold text-amber-400 mt-4 flex items-center gap-2 font-mono drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]">
             {API_BASE_URL.replace('http://', '').replace('https://', '')}
          </span>
        </div>
        <div className="bg-slate-950/80 backdrop-blur-xl border-t-2 border-emerald-500 p-5 rounded-b-xl shadow-[0_10px_30px_rgba(0,0,0,0.5)] relative overflow-hidden group col-span-2 md:col-span-1">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.15),transparent)]"></div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">Global Posture</span>
          <span className="text-2xl font-black text-emerald-400 mt-3 flex items-center gap-3 font-mono tracking-widest drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]">
            <span className="w-3 h-3 rounded-full bg-emerald-400 radar-pulse"></span>
            DEFCON 5
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        <div className="xl:col-span-7 space-y-6">
          <div className="p-6 md:p-8 bg-slate-900/90 backdrop-blur-2xl rounded-2xl shadow-[0_0_40px_rgba(0,0,0,0.7)] border border-slate-700/50 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none"></div>

            <div className="flex items-center gap-5 mb-8 border-b border-slate-800 pb-6 relative z-10">
              <div className="w-14 h-14 bg-slate-950 border border-slate-700 rounded-xl flex items-center justify-center text-2xl shadow-[inset_0_0_20px_rgba(59,130,246,0.2)] text-blue-500">
                ⚡
              </div>
              <div>
                <h2 className="text-3xl font-black text-white tracking-tighter uppercase drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]">Threat Ingestion</h2>
                <p className="text-blue-400 text-xs font-mono mt-1 tracking-widest uppercase">Autonomous Sandbox Mode</p>
              </div>
            </div>

            <div className="mb-8 relative z-10 flex flex-col gap-3">
              <button 
                onClick={startScan}
                disabled={isScanning}
                className={`w-full relative overflow-hidden text-white font-black py-5 px-6 rounded-xl shadow-[0_0_20px_rgba(0,0,0,0.5)] transition-all duration-300 flex items-center justify-center gap-3 text-sm uppercase tracking-[0.2em] cursor-pointer border-2 ${
                  isScanning 
                    ? 'bg-slate-950 border-amber-500/30 text-amber-500 cursor-not-allowed' 
                    : 'bg-[#0a0f18] hover:bg-slate-900 border-blue-500/50 hover:border-blue-400 text-blue-400 hover:text-blue-300 hover:shadow-[0_0_30px_rgba(59,130,246,0.4)] active:scale-[0.98]'
                }`}
              >
                {isScanning && <div className="absolute inset-0 bg-amber-500/5 animate-pulse"></div>}
                {isScanning ? (
                  <><span className="animate-spin text-amber-500 text-lg">⚙️</span> SWEEPING ENTERPRISE NODES...</>
                ) : (
                  <><span>🌐</span> INITIATE GLOBAL IMAP SWEEP</>
                )}
              </button>

              {isScanning && (
                <button
                  type="button"
                  onClick={stopScan}
                  className="w-full py-4 bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 hover:text-rose-200 border-2 border-rose-500/50 hover:border-rose-400 font-black rounded-xl text-xs uppercase tracking-[0.2em] transition-all duration-300 shadow-md cursor-pointer hover:shadow-[0_0_20px_rgba(244,63,94,0.3)] flex items-center justify-center gap-2"
                >
                  🛑 STOP CURRENT SWEEP
                </button>
              )}
            </div>

            {scanResult && (
              <div className="mb-8 relative z-10">
                <div className={`p-4 rounded-xl border text-xs font-mono shadow-[inset_0_0_20px_rgba(0,0,0,0.5)] text-left ${scanResult.includes('Threat(s)') || scanResult.includes('aborted') ? 'bg-amber-950/40 border-amber-500/50 text-amber-400' : 'bg-emerald-950/40 border-emerald-500/50 text-emerald-400'}`}>
                  <span className="mr-2">❯</span> {scanResult}
                </div>
              </div>
            )}

            <div className="relative flex py-4 items-center opacity-40 z-10">
              <div className="flex-grow border-t border-slate-500 border-dashed"></div>
              <span className="flex-shrink-0 mx-4 text-slate-300 text-[10px] font-bold tracking-[0.3em] uppercase font-mono">Simulation Sandbox</span>
              <div className="flex-grow border-t border-slate-500 border-dashed"></div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 mt-2 relative z-10">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-blue-400 uppercase tracking-widest font-mono">Sender Identity</label>
                  <input type="email" required placeholder="target@compromised.org" className="w-full bg-[#050810] text-slate-200 border border-slate-700/50 rounded-xl p-4 focus:border-blue-500 focus:bg-slate-900 focus:ring-1 focus:ring-blue-500 focus:outline-none transition-all text-sm font-mono placeholder-slate-700 shadow-inner"
                    value={formData.sender} onChange={(e) => setFormData({...formData, sender: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-blue-400 uppercase tracking-widest font-mono">Header Signature</label>
                  <input type="text" required placeholder="URGENT: Password Reset" className="w-full bg-[#050810] text-slate-200 border border-slate-700/50 rounded-xl p-4 focus:border-blue-500 focus:bg-slate-900 focus:ring-1 focus:ring-blue-500 focus:outline-none transition-all text-sm font-mono placeholder-slate-700 shadow-inner"
                    value={formData.subject} onChange={(e) => setFormData({...formData, subject: e.target.value})} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-bold text-blue-400 uppercase tracking-widest font-mono">Raw Payload Dump</label>
                <textarea required rows="4" placeholder="Inject raw email contents here for sandbox evaluation..." className="w-full bg-[#050810] text-slate-200 border border-slate-700/50 rounded-xl p-4 focus:border-blue-500 focus:bg-slate-900 focus:ring-1 focus:ring-blue-500 focus:outline-none transition-all text-sm font-mono resize-none placeholder-slate-700 shadow-inner custom-scrollbar"
                  value={formData.body} onChange={(e) => setFormData({...formData, body: e.target.value})}></textarea>
              </div>
              <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-blue-700 to-blue-500 hover:from-blue-600 hover:to-blue-400 text-white font-black py-4 px-4 rounded-xl transition-all duration-300 shadow-[0_0_20px_rgba(37,99,235,0.5)] hover:shadow-[0_0_30px_rgba(37,99,235,0.7)] text-sm tracking-[0.2em] uppercase cursor-pointer hover:scale-[1.01] active:scale-[0.99]">
                {loading ? "PROCESSING NEURAL GRAPH..." : "EXECUTE AI GRAPH ENGINE"}
              </button>
            </form>

            {result && !result.error && (
              <div className={`mt-10 p-6 rounded-2xl border-2 ${result.threat_category === 'Safe/Spam' ? 'bg-emerald-950/40 border-emerald-500/50 shadow-[0_0_30px_rgba(16,185,129,0.2)]' : 'bg-rose-950/40 border-rose-500/50 shadow-[0_0_30px_rgba(244,63,94,0.2)]'} backdrop-blur-md transition duration-500 animate-fade-in relative z-10`}>
                <div className="flex justify-between items-center mb-6 border-b border-slate-800 pb-4">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-slate-400">Scan Results</span>
                  <span className={`px-4 py-1.5 rounded bg-transparent border-2 text-[10px] font-mono font-black uppercase tracking-widest ${result.threat_category === 'Safe/Spam' ? 'text-emerald-400 border-emerald-500 drop-shadow-[0_0_5px_rgba(16,185,129,0.8)]' : 'text-rose-500 border-rose-500 drop-shadow-[0_0_5px_rgba(244,63,94,0.8)] glitch-text'}`}>
                    {result.threat_category === 'Safe/Spam' ? 'SYSTEM SECURE' : 'CRITICAL THREAT'}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pb-6 border-b border-slate-800">
                  <div>
                    <span className="text-[10px] text-slate-500 block font-bold uppercase tracking-widest font-mono mb-2">Vector Classification</span>
                    <span className={`text-2xl font-black tracking-tighter drop-shadow-md ${result.threat_category === 'Safe/Spam' ? 'text-emerald-400' : 'text-rose-500'}`}>{result.threat_category}</span>
                    
                    <div className="mt-4">
                      <div className="flex justify-between text-[9px] font-mono text-slate-500 mb-1 font-bold tracking-widest">
                        <span>CONFIDENCE</span>
                        <span className={result.threat_category === 'Safe/Spam' ? 'text-emerald-500' : 'text-rose-500'}>99.9%</span>
                      </div>
                      <div className="w-full bg-slate-900 rounded-full h-1">
                        <div className={`h-1 rounded-full ${result.threat_category === 'Safe/Spam' ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]' : 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.8)]'}`} style={{width: '99.9%'}}></div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-500 block font-bold uppercase tracking-widest font-mono mb-2">Routed Queue</span>
                    <span className="text-lg font-black text-amber-500 block uppercase tracking-tight">{result.assigned_team || 'Null Route'}</span>
                    <span className="text-xs text-amber-500/60 block font-mono mt-1">{result.assigned_email}</span>
                  </div>
                </div>
                <div className="pt-6">
                  <span className="text-[10px] text-blue-500 block font-bold uppercase tracking-[0.2em] font-mono mb-3">Model Reasoning Trace</span>
                  <div className="bg-[#050810] p-5 rounded-xl border border-slate-800/80 border-l-4 border-l-blue-500 shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]">
                    <p className="text-slate-300 text-sm font-mono leading-relaxed">"{result.reasoning}"</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="xl:col-span-5 flex flex-col relative group">
          <div className="absolute -inset-1 bg-gradient-to-b from-blue-500/20 to-transparent blur-xl opacity-50 group-hover:opacity-100 transition-opacity duration-1000 z-0 pointer-events-none"></div>

          <div className="bg-[#0b1120] rounded-2xl p-1.5 border border-slate-700 shadow-[0_0_30px_rgba(0,0,0,0.8)] h-full flex flex-col min-h-[500px] relative z-10 overflow-hidden">
            <div className="bg-slate-900/80 rounded-t-xl px-5 py-4 flex items-center justify-between border-b border-slate-700/50">
              <div className="flex items-center gap-2">
                <span className="flex h-3 w-3 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)]"></span>
                <span className="flex h-3 w-3 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]"></span>
                <span className="flex h-3 w-3 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
              </div>
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] font-mono">System Console</h3>
            </div>
            
            <div className="relative flex-grow bg-[#050810] rounded-b-xl overflow-hidden shadow-[inset_0_0_50px_rgba(0,0,0,0.9)]">
              <div className="absolute inset-0 crt-overlay"></div>
              <div className="absolute inset-0 p-6 font-mono text-[11px] md:text-xs text-slate-400 overflow-y-auto space-y-4 custom-scrollbar flex flex-col-reverse z-10">
                <div className="mt-4 text-slate-500 flex items-center gap-2">
                  <span className="text-blue-500 font-bold">root@aisoc:~#</span> <span className="w-2.5 h-4 bg-blue-500 animate-pulse block shadow-[0_0_8px_rgba(59,130,246,0.8)]"></span>
                </div>
                {scanLogs.map((log, index) => (
                  <div key={index} className="leading-relaxed font-medium tracking-wide">
                    <span className={`${log.includes('❌') ? 'text-rose-500 drop-shadow-[0_0_5px_rgba(244,63,94,0.6)]' : log.includes('✅') || log.includes('Signature: Safe/Spam') ? 'text-emerald-400 drop-shadow-[0_0_5px_rgba(16,185,129,0.6)]' : log.includes('Signature:') || log.includes('🛑') || log.includes('⚠️') ? 'text-rose-500 font-bold drop-shadow-[0_0_5px_rgba(244,63,94,0.6)]' : 'text-blue-400 drop-shadow-[0_0_5px_rgba(59,130,246,0.6)]'}`}>
                      {log}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

// ==========================================
// 2. SECURE ADMIN DASHBOARD
// ==========================================
function AdminDashboard() {
  const [specialists, setSpecialists] = useState([]);
  const [employees, setEmployees] = useState([]);
  
  const [newSpec, setNewSpec] = useState({ name: '', email: '', specialization: 'Malware Payload' });
  const [newEmp, setNewEmp] = useState({ name: '', email: '', department: '', app_password: '' });
  
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [confirm, setConfirm] = useState({ show: false, message: '', onConfirm: null });
  
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
  };

  const fetchData = async () => {
    try {
      const resSpec = await fetch(`${API_BASE_URL}/specialists`);
      const dataSpec = await resSpec.json();
      setSpecialists(dataSpec.specialists || []);

      const resEmp = await fetch(`${API_BASE_URL}/employees`);
      const dataEmp = await resEmp.json();
      setEmployees(dataEmp.employees || []);
    } catch (err) {
      showToast("Critical: Database Connection Failed", "error");
    }
  };

  useEffect(() => { if (isAuthenticated) fetchData(); }, [isAuthenticated]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/admin/login?password=${encodeURIComponent(password)}`, { 
        method: 'POST' 
      });
      
      if (res.ok) {
        showToast("System Access Granted", "success");
        setTimeout(() => setIsAuthenticated(true), 800);
      } else {
        showToast("Access Denied: Invalid Master Key", "error");
        setPassword(''); 
      }
    } catch (error) {
      showToast("Critical: Auth Server Unreachable", "error");
    }
  };

  const handleAddSpec = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE_URL}/specialists?name=${newSpec.name}&email=${newSpec.email}&specialization=${newSpec.specialization}`, { method: 'POST' });
    if (res.ok) {
      showToast("Specialist Node Registered");
      setNewSpec({ name: '', email: '', specialization: 'Malware Payload' });
      fetchData();
    }
  };

  const handleAddEmp = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE_URL}/employees?name=${newEmp.name}&email=${newEmp.email}&department=${newEmp.department}&app_password=${newEmp.app_password}`, { method: 'POST' });
    if (res.ok) {
      showToast("Endpoint Credential Injected");
      setNewEmp({ name: '', email: '', department: '', app_password: '' });
      fetchData();
    } else {
      showToast("Injection Failed: Identity Conflict", "error");
    }
  };

  const confirmDelete = (id, type) => {
    setConfirm({
      show: true,
      message: `Are you sure you want to revoke this ${type}? This action is permanent.`,
      onConfirm: async () => {
        const endpoint = type === 'Specialist' ? 'specialists' : 'employees';
        const res = await fetch(`${API_BASE_URL}/${endpoint}/${id}`, { method: 'DELETE' });
        if (res.ok) {
          showToast(`${type} Revoked Successfully`);
          fetchData();
        }
        setConfirm({ show: false, message: '', onConfirm: null });
      }
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-[75vh] relative z-10">
        <Toast {...toast} />
        <div className="bg-slate-900/90 backdrop-blur-3xl p-12 rounded-2xl border-2 border-slate-700 shadow-[0_0_100px_rgba(0,0,0,0.8)] text-center max-w-lg w-full relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-500 via-amber-500 to-rose-500"></div>
          
          <div className="w-24 h-24 bg-[#050810] border-2 border-amber-500/30 rounded-full mx-auto mb-8 flex items-center justify-center shadow-[inset_0_0_30px_rgba(245,158,11,0.2)] relative">
            <div className="absolute inset-0 rounded-full border border-amber-500/20 animate-[spin_4s_linear_infinite]"></div>
            <span className="text-4xl drop-shadow-[0_0_10px_rgba(245,158,11,0.8)]">🔐</span>
          </div>

          <h2 className="text-3xl font-black text-white mb-2 uppercase tracking-tighter drop-shadow-md">System Override</h2>
          <p className="text-amber-500 text-[10px] mb-10 font-mono tracking-[0.2em] uppercase font-bold">Authentication Required for Database Access</p>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <input 
              type="password" 
              placeholder="ENTER MASTER KEY" 
              required 
              className="w-full bg-[#050810] text-amber-500 border-2 border-slate-700 p-5 rounded-xl focus:outline-none focus:border-amber-500 transition-all text-center font-mono tracking-[0.4em] text-sm placeholder-slate-700 shadow-inner"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button className="w-full bg-amber-600 hover:bg-amber-500 text-[#050810] font-black py-5 rounded-xl shadow-[0_0_20px_rgba(217,119,6,0.4)] hover:shadow-[0_0_30px_rgba(217,119,6,0.6)] transition-all text-sm uppercase tracking-[0.3em] cursor-pointer hover:scale-[1.02] active:scale-[0.98]">
              Decrypt Matrix
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-10 bg-slate-900/90 rounded-2xl border border-slate-700 text-white relative z-10">
      
      <Toast {...toast} />
      <ConfirmModal {...confirm} onCancel={() => setConfirm({ ...confirm, show: false })} />
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-5 border-b border-slate-800 pb-8">
        <div>
          <h2 className="text-4xl font-black flex items-center gap-4 uppercase tracking-tighter drop-shadow-md">
            <span className="text-blue-500 text-3xl">⚙️</span> Infrastructure Config
          </h2>
          <p className="text-slate-400 text-xs mt-2 font-mono tracking-widest uppercase">Active Databases: specialists.db | endpoints.db</p>
        </div>
        <button onClick={() => { setIsAuthenticated(false); setPassword(''); }} className="px-6 py-3 bg-[#050810] hover:bg-rose-950/40 border-2 border-slate-800 hover:border-rose-500/50 rounded-xl text-[10px] text-slate-300 hover:text-rose-400 font-black uppercase tracking-[0.2em] transition-all shadow-inner">
          Terminate Session
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
        <div className="bg-[#050810] p-6 md:p-8 rounded-2xl border border-slate-800 shadow-[inset_0_0_30px_rgba(0,0,0,0.8)] relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.8)]"></div>
          <h3 className="text-sm font-black mb-6 text-blue-500 flex items-center gap-3 uppercase tracking-[0.2em] drop-shadow-[0_0_5px_rgba(59,130,246,0.5)]"><span>🛡️</span> IT Specialists Cluster</h3>
          
          <form onSubmit={handleAddSpec} className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 bg-slate-900/50 p-6 rounded-xl border border-slate-800">
            <input type="text" placeholder="Identity Name" required className="bg-[#050810] p-3.5 rounded-lg border border-slate-700 focus:outline-none focus:border-blue-500 text-xs text-white font-mono shadow-inner" value={newSpec.name} onChange={e => setNewSpec({...newSpec, name: e.target.value})} />
            <input type="email" placeholder="Secure Mail Relay" required className="bg-[#050810] p-3.5 rounded-lg border border-slate-700 focus:outline-none focus:border-blue-500 text-xs text-white font-mono shadow-inner" value={newSpec.email} onChange={e => setNewSpec({...newSpec, email: e.target.value})} />
            <select className="bg-[#050810] p-3.5 rounded-lg border border-slate-700 focus:outline-none focus:border-blue-500 text-xs text-slate-300 font-mono shadow-inner" value={newSpec.specialization} onChange={e => setNewSpec({...newSpec, specialization: e.target.value})}>
              <option>Malware Payload</option>
              <option>Credential Theft</option>
              <option>Financial Fraud</option>
            </select>
            <button className="bg-blue-600/20 hover:bg-blue-600/40 border border-blue-500/50 text-blue-400 hover:text-white rounded-lg font-black p-3.5 text-[10px] transition uppercase tracking-[0.2em] cursor-pointer hover:shadow-[0_0_15px_rgba(59,130,246,0.3)]">Register Node</button>
          </form>
          
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/80 shadow-inner">
            <table className="w-full text-left whitespace-nowrap">
              <thead className="bg-[#050810] text-[9px] text-slate-500 uppercase tracking-[0.2em] border-b border-slate-800 font-mono">
                <tr><th className="p-5 font-bold">Identity</th><th className="p-5 font-bold">Relay Email</th><th className="p-5 font-bold">Cluster Role</th><th className="p-5 text-right font-bold">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50 text-xs">
                {specialists.map((s, i) => (
                  <tr key={i} className="hover:bg-slate-900/80 transition-colors">
                    <td className="p-5 font-bold text-white">{s[1]}</td>
                    <td className="p-5 text-slate-400 font-mono">{s[2]}</td>
                    <td className="p-5"><span className="px-3 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/30 rounded text-[9px] uppercase font-black tracking-widest">{s[3]}</span></td>
                    <td className="p-5 text-right"><button onClick={() => confirmDelete(s[0], 'Specialist')} className="text-rose-500 hover:text-rose-400 text-[10px] font-black uppercase tracking-widest cursor-pointer hover:underline">Revoke</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-[#050810] p-6 md:p-8 rounded-2xl border border-slate-800 shadow-[inset_0_0_30px_rgba(0,0,0,0.8)] relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.8)]"></div>
          <h3 className="text-sm font-black mb-6 text-emerald-500 flex items-center gap-3 uppercase tracking-[0.2em] drop-shadow-[0_0_5px_rgba(16,185,129,0.5)]"><span>🎯</span> Target Endpoint Registry</h3>
          
          <form onSubmit={handleAddEmp} className="grid grid-cols-1 gap-4 mb-8 bg-slate-900/50 p-6 rounded-xl border border-slate-800">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input type="text" placeholder="Identity Name" required className="bg-[#050810] p-3.5 rounded-lg border border-slate-700 focus:outline-none focus:border-emerald-500 text-xs text-white font-mono shadow-inner" value={newEmp.name} onChange={e => setNewEmp({...newEmp, name: e.target.value})} />
              <input type="email" placeholder="Endpoint Mail" required className="bg-[#050810] p-3.5 rounded-lg border border-slate-700 focus:outline-none focus:border-emerald-500 text-xs text-white font-mono shadow-inner" value={newEmp.email} onChange={e => setNewEmp({...newEmp, email: e.target.value})} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input type="text" placeholder="Unit (Dept)" required className="bg-[#050810] p-3.5 rounded-lg border border-slate-700 focus:outline-none focus:border-emerald-500 text-xs text-white font-mono shadow-inner" value={newEmp.department} onChange={e => setNewEmp({...newEmp, department: e.target.value})} />
              
              <div className="relative">
                <input 
                  type="password" 
                  placeholder="App Password (16 char)" 
                  required 
                  className="w-full bg-[#050810] p-3.5 rounded-lg border border-slate-700 focus:outline-none focus:border-emerald-500 text-xs text-amber-500 font-mono tracking-widest shadow-inner placeholder-slate-600" 
                  value={newEmp.app_password} 
                  onChange={e => setNewEmp({...newEmp, app_password: e.target.value})} 
                />
                <button 
                  type="button"
                  onClick={() => setConfirm({
                    show: true, 
                    message: "1. Go to Google Account > Security.\n2. Enable 2-Step Verification.\n3. Click 'App passwords' at the bottom.\n4. Create a new app name, then copy the 16-character code provided.",
                    onConfirm: null 
                  })}
                  className="absolute right-2 top-2.5 text-[9px] font-bold bg-slate-800 text-slate-400 px-2 py-1.5 rounded hover:bg-emerald-900 hover:text-emerald-400 transition-colors uppercase tracking-widest border border-slate-700 hover:border-emerald-500 cursor-pointer"
                >
                  HELP ?
                </button>
              </div>

            </div>
            <button className="bg-emerald-600/20 hover:bg-emerald-600/40 border border-emerald-500/50 text-emerald-400 hover:text-white rounded-lg font-black p-4 text-[10px] transition uppercase tracking-[0.2em] cursor-pointer mt-2 hover:shadow-[0_0_15px_rgba(16,185,129,0.3)]">Deploy Credentials</button>
          </form>

          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/80 shadow-inner">
            <table className="w-full text-left whitespace-nowrap">
              <thead className="bg-[#050810] text-[9px] text-slate-500 uppercase tracking-[0.2em] border-b border-slate-800 font-mono">
                <tr><th className="p-5 font-bold">Identity</th><th className="p-5 font-bold">Mail Address</th><th className="p-5 font-bold">Auth Token</th><th className="p-5 text-right font-bold">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50 text-xs">
                {employees.map((e, i) => (
                  <tr key={i} className="hover:bg-slate-900/80 transition-colors">
                    <td className="p-5 font-bold text-white">{e[1]}</td>
                    <td className="p-5 text-slate-400 font-mono">{e[2]}</td>
                    <td className="p-5"><CredentialBadge password={e[4]} /></td>
                    <td className="p-5 text-right"><button onClick={() => confirmDelete(e[0], 'Employee')} className="text-rose-500 hover:text-rose-400 text-[10px] font-black uppercase tracking-widest cursor-pointer hover:underline">Revoke</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 3. NAVIGATION WRAPPER
// ==========================================
function NavigationBar() {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-[#050810]/95 backdrop-blur-3xl border-b border-blue-900/30 p-4 sticky top-0 z-50 shadow-[0_10px_30px_rgba(0,0,0,0.8)]">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-5">
        
        <div className="flex items-center gap-5 w-full sm:w-auto justify-center sm:justify-start">
          <div className="w-12 h-12 bg-slate-950 border-2 border-blue-500/50 rounded-xl flex items-center justify-center text-white font-black text-sm shadow-[0_0_15px_rgba(59,130,246,0.3)] relative overflow-hidden">
            <div className="absolute inset-0 bg-blue-500/10 animate-pulse"></div>
            <span className="text-blue-500 text-2xl drop-shadow-[0_0_5px_rgba(59,130,246,0.8)]">🛡️</span>
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-black text-white tracking-[0.2em] uppercase leading-none drop-shadow-md">AI-SOC</h1>
              <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 text-[9px] font-black font-mono rounded uppercase tracking-widest border border-blue-500/50 shadow-[0_0_10px_rgba(59,130,246,0.3)]">Active</span>
            </div>
            <span className="text-[10px] text-blue-400/60 font-mono tracking-widest uppercase block mt-1.5 font-bold">v3.0 Neural Graph Matrix</span>
          </div>
        </div>
        
        <div className="flex w-full sm:w-auto bg-[#0a0f18] p-1.5 rounded-xl border border-slate-800 shadow-[inset_0_0_15px_rgba(0,0,0,0.5)] gap-2">
          <Link 
            to="/" 
            className={`flex-1 sm:flex-initial text-center px-8 py-3 rounded-lg text-xs font-black uppercase tracking-[0.2em] transition-all duration-300 ${
              isActive('/') 
                ? 'bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.6)]' 
                : 'text-slate-500 hover:text-blue-400 hover:bg-slate-900/50'
            }`}
          >
            Terminal View
          </Link>
          <Link 
            to="/admin" 
            className={`flex-1 sm:flex-initial text-center px-8 py-3 rounded-lg text-xs font-black uppercase tracking-[0.2em] transition-all duration-300 ${
              isActive('/admin') 
                ? 'bg-amber-600 text-[#050810] shadow-[0_0_20px_rgba(217,119,6,0.6)]' 
                : 'text-slate-500 hover:text-amber-400 hover:bg-slate-900/50'
            }`}
          >
            Node Config
          </Link>
        </div>
      </div>
    </nav>
  );
}

// ==========================================
// 4. MAIN APP WRAPPER (PRE-WARM BOOT SCREEN)
// ==========================================
export default function App() {
  const [isSystemReady, setIsSystemReady] = useState(false);
  const [countdown, setCountdown] = useState(30);

  // Countdown Timer Logic
  useEffect(() => {
    if (countdown <= 0 || isSystemReady) return;
    
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown, isSystemReady]);

  // Server Ping Logic
  useEffect(() => {
    let isMounted = true;

    const wakeUpServer = async () => {
      while (isMounted) {
        try {
          const response = await fetch(`${API_BASE_URL}/health`, { 
              cache: 'no-store' 
          }); 
          
          if (response.ok) {
            if (isMounted) setIsSystemReady(true);
            break; 
          }
        } catch (error) {
          console.log("Server still waking up, retrying in 3 seconds...");
        }
        
        await new Promise(resolve => setTimeout(resolve, 3000));
      }
    };

    wakeUpServer();

    return () => { isMounted = false; }; 
  }, []);

  if (!isSystemReady) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#03050a] text-emerald-400 font-mono relative overflow-hidden">
        <CyberStyles />
        <div className="absolute inset-0 crt-overlay"></div>
        <div className="relative z-10 flex flex-col items-center text-center px-4">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500 mb-6 shadow-[0_0_20px_rgba(59,130,246,0.6)]"></div>
          
          <h2 className="text-2xl font-black tracking-[0.3em] animate-pulse drop-shadow-[0_0_10px_rgba(59,130,246,0.8)] text-blue-500 uppercase">
            Initializing AI-SOC Matrix
          </h2>
          
          <p className="text-[10px] text-slate-400 mt-4 uppercase tracking-widest font-bold max-w-md leading-relaxed">
            Establishing secure server uplink... (Cold Boot Protocol)<br/>
            <span className="text-slate-500 mt-2 block">Because we are using a cold-start container, this initialization sequence can take up to 30 seconds.</span>
          </p>

          <div className={`mt-8 text-sm font-black font-mono tracking-[0.2em] uppercase transition-colors duration-500 ${countdown > 10 ? 'text-amber-500 drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]' : 'text-rose-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.6)] animate-pulse'}`}>
            Estimated time remaining: {countdown}s
          </div>
        </div>
      </div>
    );
  }

  return (
    <ScanProvider>
      <Router>
        <CyberStyles />
        <div className="min-h-screen bg-[#03050a] text-slate-300 font-sans selection:bg-blue-500/30 selection:text-white pb-16 relative overflow-x-hidden">
          
          <div className="fixed inset-0 z-0 opacity-[0.02]" style={{ backgroundImage: 'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)', backgroundSize: '50px 50px' }}></div>
          <div className="fixed inset-0 z-0 bg-[radial-gradient(circle_at_50%_0%,rgba(30,58,138,0.2),transparent_70%)] pointer-events-none"></div>
          <div className="radar-sweep"></div>

          <NavigationBar />
          
          <div className="p-4 md:p-6 lg:p-10 relative z-10">
            <Routes>
              <Route path="/" element={<TriagePortal />} />
              <Route path="/admin" element={<AdminDashboard />} />
            </Routes>
          </div>
        </div>
      </Router>
    </ScanProvider>
  );
}