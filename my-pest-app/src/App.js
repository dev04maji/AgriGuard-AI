import React, { useState } from 'react';
import './App.css';

const translations = {
  en: { title: "AgriGuard AI", login: "Farmer Login", scan: "Scan your crop", field: "Field Overview", weather: "Weather & Pest Risk", alerts: "Recent Alerts", actions: "Quick Actions" },
  hi: { title: "एग्रीगार्ड एआई", login: "किसान लॉगिन", scan: "अपनी फसल को स्कैन करें", field: "क्षेत्र का अवलोकन", weather: "मौसम और कीट जोखिम", alerts: "हालिया अलर्ट", actions: "त्वरित कार्रवाई" },
  bn: { title: "এগ্রিগার্ড এআই", login: "কৃষক লগইন", scan: "আপনার ফসল স্ক্যান করুন", field: "ফিল্ড ওভারভিউ", weather: "আবহাওয়া ও কীটপতঙ্গ ঝুঁকি", alerts: "সাম্প্রতিক সতর্কতা", actions: "দ্রুত পদক্ষেপ" },
  mr: { title: "अॅग्रीगार्ड एआय", login: "शेतकरी लॉगिन", scan: "आपले पीक स्कॅन करा", field: "क्षेत्राचे विहंगावलोकन", weather: "हवामान आणि कीड जोखीम", alerts: "अलीकडील अलर्ट", actions: "त्वरित क्रिया" }
};

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [lang, setLang] = useState('en');
  const [activeTab, setActiveTab] = useState('home'); 
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedSymptom, setSelectedSymptom] = useState(null);

  // --- LOGIN STATES ---
  const [farmerId, setFarmerId] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const symptomsData = {
    "Yellow leaves": "Nitrogen deficiency or early blight. Recommendation: Apply urea and improve drainage.",
    "Brown spots": "Likely Fungal/Target Spot. Recommendation: Use Copper-based fungicide.",
    "Wilting": "Bacterial Wilt or Root Rot. Recommendation: Check soil moisture, avoid overwatering.",
    "Holes in leaves": "Pest attack (Caterpillars). Recommendation: Use organic Neem spray.",
    "White powder": "Powdery Mildew. Recommendation: Ensure sunlight and apply sulfur-based spray."
  };

  // --- SECURE LOGIN LOGIC ---
  const handleLoginSubmit = () => {
    // Requirements: 8+ chars, Upper, Lower, Number, Special Character
    const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    if (!farmerId) {
      setLoginError("Please enter a Farmer ID.");
      return;
    }

    if (!strongPasswordRegex.test(password)) {
      setLoginError("Password must be 8+ chars with Upper, Lower, Number, & Special Char.");
      return;
    }

    setLoginError("");
    setIsLoggedIn(true);
  };

  // --- AI SCANNER LOGIC ---
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const response = await fetch("http:// 10.189.58.81:8000/predict", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      setPrediction(data);
    } catch (error) {
      alert("Backend Server not detected! Please ensure your Python FastAPI is running.");
    } finally {
      setLoading(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="login-screen">
        <div className="login-card">
          <h1>{translations[lang].title}</h1>
          <p>Secure Farmer Login</p>
          
          <select className="lang-dropdown" onChange={(e) => setLang(e.target.value)}>
            <option value="en">English</option>
            <option value="hi">Hindi (हिंदी)</option>
            <option value="bn">Bengali (বাংলা)</option>
            <option value="mr">Marathi (मराठी)</option>
          </select>

          <input 
            type="text" 
            placeholder="Farmer ID" 
            className="id-input" 
            value={farmerId}
            onChange={(e) => setFarmerId(e.target.value)}
          />

          <input 
            type="password" 
            placeholder="Password (e.g. Farmer@123)" 
            className="id-input" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {loginError && <p className="error-msg">{loginError}</p>}

          <button className="login-btn" onClick={handleLoginSubmit}>
            {translations[lang].login}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* 1. SCANNER & CAMERA SECTION */}
      <section className="scan-section">
        <h2>{translations[lang].scan}</h2>
        
        {prediction && (
          <div className="prediction-box">
            <h3 style={{ color: '#4ade80' }}>Detected: {prediction.disease}</h3>
            <p>Match Accuracy: {prediction.confidence}%</p>
            <button className="clear-btn" onClick={() => setPrediction(null)}>Scan New</button>
          </div>
        )}

        <label className="upload-button">
          {loading ? "⌛ Analyzing..." : "📸 OPEN CAMERA SCANNER"}
          <input 
            type="file" 
            hidden 
            onChange={handleFileUpload} 
            accept="image/*" 
            capture="environment" 
          />
        </label>
        
        <div className="symptom-chips">
          {Object.keys(symptomsData).map(chip => (
            <span 
              key={chip} 
              className={`chip ${selectedSymptom === chip ? 'active-chip' : ''}`}
              onClick={() => setSelectedSymptom(chip)}
            >
              {chip}
            </span>
          ))}
        </div>

        {selectedSymptom && (
          <div className="description-card">
            <h4>ℹ️ {selectedSymptom} Advice</h4>
            <p>{symptomsData[selectedSymptom]}</p>
            <button className="close-btn" onClick={() => setSelectedSymptom(null)}>Close</button>
          </div>
        )}
      </section>

      {/* 2. DASHBOARD GRID (Field Map & Weather) */}
      <div className="main-grid">
        <div className="grid-card">
          <div className="card-header"><h3>{translations[lang].field}</h3><span className="live-badge">Live</span></div>
          <div className="field-map">
            {[...Array(15)].map((_, i) => (
              <div key={i} className={`fblock ${i === 6 || i === 7 ? 'danger' : i % 4 === 0 ? 'warn' : 'healthy'}`}>
                {String.fromCharCode(65 + Math.floor(i/5))}{i%5 + 1}
              </div>
            ))}
          </div>
        </div>

        <div className="grid-card">
          <div className="card-header"><h3>{translations[lang].weather}</h3></div>
          <div className="weather-strip">
            <div className="wday current">Today <br/> ⛅ 32°C <div className="risk-h">High</div></div>
            <div className="wday">Sat <br/> 🌧 28°C <div className="risk-h">High</div></div>
          </div>
        </div>
      </div>

      {/* 3. STICKY BOTTOM NAVIGATION */}
      <nav className="bottom-nav">
        <div className="nav-item active" onClick={() => window.scrollTo(0,0)}>🏠<span>Home</span></div>
        <div className="nav-item" onClick={() => document.querySelector('.scan-section').scrollIntoView()}>🔬<span>Scan</span></div>
        <div className="nav-item">🗺️<span>Fields</span></div>
        <div className="nav-item">🔔<span>Alerts</span></div>
      </nav>
    </div>
  );
}

export default App;