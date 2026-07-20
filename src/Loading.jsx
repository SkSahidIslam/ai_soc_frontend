import React, { useState, useEffect } from 'react';

const Loading = () => {
  const [countdown, setCountdown] = useState(30);

  useEffect(() => {
    if (countdown <= 0) return;
    
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', fontFamily: 'sans-serif', backgroundColor: '#f8f9fa' }}>
      {/* CSS Spinner */}
      <div style={{ border: '4px solid #e0e0e0', borderTop: '4px solid #3498db', borderRadius: '50%', width: '50px', height: '50px', animation: 'spin 1s linear infinite' }} />
      
      <h2 style={{ marginTop: '20px', color: '#333' }}>Initializing AI-SOC Engine...</h2>
      
      <p style={{ color: '#666', textAlign: 'center', maxWidth: '450px', lineHeight: '1.6' }}>
        Our secure forensic telemetry server is currently spinning up. Because we are using a cold-start container, this initialization sequence can take up to 30 seconds.
      </p>

      <div style={{ marginTop: '20px', fontSize: '1.2rem', fontWeight: 'bold', color: countdown > 10 ? '#e74c3c' : '#f39c12' }}>
        Estimated connection time remaining: {countdown}s
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Loading;