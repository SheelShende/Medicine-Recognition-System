import { useState } from 'react';
import axios from 'axios';
import Chatbox from '../components/Chatbox'; 
import imageCompression from 'browser-image-compression';

export default function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [identifiedDrug, setIdentifiedDrug] = useState("");

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setIdentifiedDrug(""); 
    }
  };

  const handleScan = async () => {
    if (!selectedFile) return;
    setIsScanning(true);

    try {
      // Re-applying the compression we successfully built earlier
      const options = {
        maxSizeMB: 0.5,          
        maxWidthOrHeight: 1024,  
        useWebWorker: true       
      };
      
      const compressedFile = await imageCompression(selectedFile, options);
      
      const formData = new FormData();
      // Crucial: Keeping the selectedFile.name prevents the Blob crash
      formData.append("file", compressedFile, selectedFile.name);

      const response = await axios.post("http://localhost:8000/scan-pill/", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      
      setIdentifiedDrug(response.data.identified_drug || response.data.drug_name);
    } catch (error) {
      console.error("Scanning failed:", error);
      alert("Failed to scan medication. Make sure the backend is running.");
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh',
      width: '100vw', 
      margin: 0,
      backgroundColor: '#F8FAF8', 
      backgroundImage: 'radial-gradient(circle at 50% 0%, #F4EFE6 0%, #F8FAF8 65%)',
      color: '#1B2A22', 
      fontFamily: 'Inter, system-ui, sans-serif',
      padding: '4rem 2rem',
      overflowX: 'hidden' 
    }}>
      
      {/* Dynamic Container */}
      <div style={{ 
        maxWidth: identifiedDrug ? '1100px' : '750px', 
        margin: '0 auto', 
        display: 'flex', 
        flexDirection: 'column',
        transition: 'max-width 0.5s ease-in-out'
      }}>
        
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <h1 style={{ 
            fontSize: '2.5rem', 
            fontWeight: '800', 
            margin: '0 0 1rem 0',
            background: 'linear-gradient(135deg, #1B4332 0%, #40916C 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            lineHeight: '1.2'
          }}>
            GenAI Medicine Tracker
          </h1>
          <p style={{ color: '#526058', fontSize: '1.05rem', margin: 0, lineHeight: '1.5' }}>
            Upload a pill image to analyze its FDA profile and chat with the medical AI.
          </p>
        </div>

        {/* Dashboard Grid Layout */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: identifiedDrug ? '350px 1fr' : '1fr', 
          gap: '2.5rem',
          alignItems: 'start',
          transition: 'all 0.5s ease-in-out'
        }}>
          
          {/* LEFT COLUMN: Scanner Card */}
          <div style={{
            background: '#FFFFFF',
            border: '1px solid #E5EAE6',
            borderRadius: '24px',
            padding: '2rem',
            boxShadow: '0 10px 30px -10px rgba(27, 42, 34, 0.08)',
          }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: '600', color: '#1B2A22', margin: '0 0 1.25rem 0', textAlign: 'center' }}>
              Upload Image
            </h2>

            <label style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              height: '220px',
              border: '2px dashed #C7D6CC',
              borderRadius: '16px',
              cursor: 'pointer',
              backgroundColor: '#FAF8F5',
              marginBottom: '1.5rem',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <input type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
              
              {previewUrl ? (
                <>
                  <img 
                    src={previewUrl} 
                    alt="Preview" 
                    style={{ 
                      width: '100%', 
                      height: '100%', 
                      maxHeight: '180px',
                      objectFit: 'contain',
                      padding: '1rem',
                      opacity: isScanning ? 0.5 : 1 
                    }} 
                  />
                  {isScanning && <div className="scanner-laser" />}
                </>
              ) : (
                <div style={{ textAlign: 'center', color: '#6B7B72', padding: '2rem' }}>
                  <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '0.75rem' }}>📸</span>
                  <span style={{ fontWeight: '600', color: '#1B2A22' }}>Click to upload</span>
                  <div style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>PNG, JPG up to 5MB</div>
                </div>
              )}
            </label>

            <button 
              onClick={handleScan}
              disabled={!selectedFile || isScanning}
              style={{
                width: '100%',
                padding: '1rem',
                background: (!selectedFile || isScanning) ? '#E5EAE6' : 'linear-gradient(135deg, #2D6A4F 0%, #40916C 100%)',
                color: (!selectedFile || isScanning) ? '#8A9A91' : '#FFFFFF',
                border: 'none',
                borderRadius: '12px',
                fontSize: '1rem',
                fontWeight: '600',
                cursor: (!selectedFile || isScanning) ? 'not-allowed' : 'pointer',
                boxShadow: (!selectedFile || isScanning) ? 'none' : '0 6px 16px -4px rgba(45, 106, 79, 0.35)',
                transition: 'all 0.2s ease',
              }}
            >
              {isScanning ? 'Analyzing Details...' : 'Scan Medication'}
            </button>
          </div>

          {/* RIGHT COLUMN: AI Analysis & Chatbox (or Idle Feature Cards) */}
          <div style={{ height: '100%' }}>
            
            {identifiedDrug ? (
              <div style={{ animation: 'fadeIn 0.5s ease-in-out' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    background: '#E9F5EE',
                    border: '1px solid #B7E4C7',
                    color: '#1B4332',
                    padding: '0.5rem 1.25rem',
                    borderRadius: '9999px',
                    fontSize: '1.05rem',
                    fontWeight: '700',
                  }}>
                    <span style={{ fontSize: '1.2rem' }}>✓</span> {identifiedDrug}
                  </div>
                  <span style={{ color: '#526058', fontSize: '0.9rem', fontWeight: '500' }}>Active Medical Profile</span>
                </div>
                <Chatbox drugName={identifiedDrug} />
              </div>
            ) : (
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                gap: '1rem', 
                animation: 'fadeIn 0.5s ease-in-out' 
              }}>
                <FeatureCard icon="👁️" title="Multimodal Vision" desc="Zero-shot identification of loose pills and blister packs via Gemini AI." />
                <FeatureCard icon="🏛️" title="openFDA Grounding" desc="Cross-references the identified generic name with government databases." />
                <FeatureCard icon="💬" title="Interactive Medical Chat" desc="Ask follow-up questions regarding dosage, warnings, and side effects." />
              </div>
            )}
          </div>
        </div>
      </div>

      <style>
        {`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateX(10px); }
            to { opacity: 1; transform: translateX(0); }
          }
          .scanner-laser {
            position: absolute;
            left: 0;
            width: 100%;
            height: 3px;
            background: #52B788;
            box-shadow: 0 0 15px 4px rgba(82, 183, 136, 0.5);
            animation: sweep 2s ease-in-out infinite;
            z-index: 10;
          }
          @keyframes sweep {
            0% { top: 0%; }
            50% { top: 98%; }
            100% { top: 0%; }
          }
        `}
      </style>
    </div>
  );
}

function FeatureCard({ icon, title, desc }) {
  return (
    <div style={{
      background: '#FFFFFF',
      border: '1px solid #E5EAE6',
      borderRadius: '16px',
      padding: '1.25rem 1.5rem',
      display: 'flex',
      alignItems: 'center',
      gap: '1.25rem',
      boxShadow: '0 4px 12px -4px rgba(27, 42, 34, 0.05)'
    }}>
      <div style={{ fontSize: '2rem', background: '#FAF8F5', border: '1px solid #EBE5DA', padding: '0.75rem', borderRadius: '12px' }}>
        {icon}
      </div>
      <div>
        <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1.05rem', color: '#1B2A22' }}>{title}</h3>
        <p style={{ margin: 0, fontSize: '0.9rem', color: '#526058', lineHeight: '1.4' }}>{desc}</p>
      </div>
    </div>
  );
}