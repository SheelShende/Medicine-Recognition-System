import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import imageCompression from 'browser-image-compression';
import { supabase } from './supabaseClient';
import Chatbox from '../components/Chatbox';
import HomePage from './pages/HomePage';
import ScannerPage from './pages/ScannerPage';
import CabinetPage from './pages/CabinetPage';
import RecentScansPage from './pages/RecentScansPage';
import AuthPage from './pages/AuthPage';
import { MedLensMark } from '../components/MedLensLogo';

const PROTECTED_NOTICES = {
  scanner: 'Sign in to use the Pill Scanner and AI Medical Assistant.',
  cabinet: 'Sign in to access and manage your personal Medicine Cabinet.',
  recent: 'Sign in to view your synced Recent Scans history.',
};

function formatRelativeTime(isoString) {
  if (!isoString) return 'Just now';
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(isoString).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [topSearch, setTopSearch] = useState('');

  // Auth State
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authNotice, setAuthNotice] = useState('');

  const activePageRef = useRef(activePage);

  useEffect(() => {
    activePageRef.current = activePage;
  }, [activePage]);

  // Scanner & Chat State
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [identifiedDrug, setIdentifiedDrug] = useState('Ibuprofen');
  const [queuedPrompt, setQueuedPrompt] = useState(null);
  const [threadsByDrug, setThreadsByDrug] = useState({});

  // Synced User Data (Supabase PostgreSQL)
  const [recentScans, setRecentScans] = useState([]);
  const [cabinet, setCabinet] = useState([]);
  const [prefillMedName, setPrefillMedName] = useState('');

  // 1. Listen to Supabase Auth Session
  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        setUser(session?.user ?? null);
        setAuthLoading(false);
      })
      .catch((err) => {
        console.error('Supabase session error:', err);
        setAuthLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);

      if (event === 'SIGNED_IN') {
        const fromOAuth =
          sessionStorage.getItem('sagerx_post_auth_page') ||
          sessionStorage.getItem('medlens_post_auth_page');
        if (fromOAuth || activePageRef.current === 'auth') {
          sessionStorage.removeItem('sagerx_post_auth_page');
          sessionStorage.removeItem('medlens_post_auth_page');
          setAuthNotice('');
          setActivePage('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }

      if (event === 'SIGNED_OUT') {
        setAuthNotice('');
        setActivePage('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // 2. Load User's Cabinet & Recent Scans on Login
  useEffect(() => {
    if (!user) {
      setCabinet([]);
      setRecentScans([]);
      setPrefillMedName('');
      setThreadsByDrug({});
      setSelectedFile(null);
      setPreviewUrl(null);
      setIdentifiedDrug('Ibuprofen');
      return;
    }

    const fetchUserData = async () => {
      const [cabinetRes, scansRes] = await Promise.all([
        supabase
          .from('medicine_cabinet')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('recent_scans')
          .select('*')
          .eq('user_id', user.id)
          .order('scanned_at', { ascending: false })
          .limit(20),
      ]);

      if (!cabinetRes.error && cabinetRes.data) {
        setCabinet(cabinetRes.data);
      }

      if (!scansRes.error && scansRes.data) {
        setRecentScans(
          scansRes.data.map((row) => ({
            id: row.id,
            name: row.name,
            dose: row.dose,
            time: formatRelativeTime(row.scanned_at),
          }))
        );
      }
    };

    fetchUserData();
  }, [user]);

  const navigateTo = (page) => {
    if (page === 'home' || page === 'auth') {
      setAuthNotice('');
      setActivePage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (!user) {
      setAuthNotice(PROTECTED_NOTICES[page] || 'Sign in to access this feature.');
      setActivePage('auth');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setAuthNotice('');
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setAuthNotice('');
    setActivePage('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- RECENT SCANS (Supabase CRUD) ---
  const addToRecentScans = async (drugName, label = 'Scanned Rx') => {
    if (!user || !drugName || drugName.toLowerCase() === 'unknown') return;

    await supabase.from('recent_scans').delete().eq('user_id', user.id).ilike('name', drugName);

    const { data, error } = await supabase
      .from('recent_scans')
      .insert({ user_id: user.id, name: drugName, dose: label })
      .select()
      .single();

    if (!error && data) {
      setRecentScans((prev) => {
        const filtered = prev.filter((item) => item.name.toLowerCase() !== drugName.toLowerCase());
        return [{ id: data.id, name: data.name, dose: data.dose, time: 'Just now' }, ...filtered].slice(0, 20);
      });
    }
  };

  const handleDeleteScan = async (id) => {
    if (!user) return;
    setRecentScans((prev) => prev.filter((s) => s.id !== id));
    await supabase.from('recent_scans').delete().eq('id', id).eq('user_id', user.id);
  };

  const handleClearHistory = async () => {
    if (!user) return;
    setRecentScans([]);
    await supabase.from('recent_scans').delete().eq('user_id', user.id);
  };

  // --- SCANNER PIPELINE ---
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleScan = async () => {
    if (!selectedFile || !user) return;
    setIsScanning(true);

    try {
      const options = { maxSizeMB: 0.5, maxWidthOrHeight: 1024, useWebWorker: true };
      const compressedFile = await imageCompression(selectedFile, options);
      const formData = new FormData();
      formData.append('file', compressedFile, selectedFile.name);

      const response = await axios.post('http://localhost:8000/scan-pill/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const detected = response.data.identified_drug || response.data.drug_name;
      if (detected) {
        setIdentifiedDrug(detected);
        addToRecentScans(detected, 'Vision Scan');
      }
    } catch (error) {
      console.error('Scanning failed:', error);
      alert('Failed to scan medication. Make sure the backend is running.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleManualDrugSelect = (drugName) => {
    setIdentifiedDrug(drugName);
    addToRecentScans(drugName, 'Manual Lookup');
  };

  const handleOpenDrugInChat = (drugName) => {
    if (!user) {
      navigateTo('scanner');
      return;
    }
    setIdentifiedDrug(drugName);
    navigateTo('scanner');
  };

  const handleTopSearchSubmit = (e) => {
    e.preventDefault();
    const cleaned = topSearch.trim();
    if (!cleaned) return;

    if (!user) {
      setAuthNotice(`Sign in to look up "${cleaned}" and open AI Medical Chat.`);
      setActivePage('auth');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    handleManualDrugSelect(cleaned);
    setTopSearch('');
    navigateTo('scanner');
  };

  // --- MEDICINE CABINET (Supabase CRUD) ---
  const isInCabinet = cabinet.some(
    (item) => item.name.toLowerCase() === (identifiedDrug || '').toLowerCase()
  );

  const handleAddToCabinet = async (drugName, schedule = 'As directed') => {
    if (!user || !drugName || drugName.toLowerCase() === 'unknown') return false;
    const exists = cabinet.some((c) => c.name.toLowerCase() === drugName.toLowerCase());
    if (exists) {
      alert(`${drugName} is already in your Medicine Cabinet.`);
      return false;
    }

    const { data, error } = await supabase
      .from('medicine_cabinet')
      .insert({
        user_id: user.id,
        name: drugName,
        schedule,
        taken: false,
        starred: false,
      })
      .select()
      .single();

    if (error) {
      console.error('Supabase insert error:', error);
      alert(`Could not save medication: ${error.message}`);
      return false;
    }

    if (data) {
      setCabinet((prev) => [data, ...prev]);
      return true;
    }
    return false;
  };

  const handleSendToCabinet = (drugName = identifiedDrug) => {
    if (!drugName || drugName.toLowerCase() === 'unknown') return;

    if (!user) {
      navigateTo('cabinet');
      return;
    }

    const alreadySaved = cabinet.some(
      (item) => item.name.toLowerCase() === drugName.toLowerCase()
    );

    if (!alreadySaved) {
      setPrefillMedName(drugName);
    }
    navigateTo('cabinet');
  };

  const handleToggleTaken = async (id) => {
    const target = cabinet.find((m) => m.id === id);
    if (!target || !user) return;
    const nextTaken = !target.taken;

    setCabinet((prev) => prev.map((m) => (m.id === id ? { ...m, taken: nextTaken } : m)));
    await supabase.from('medicine_cabinet').update({ taken: nextTaken }).eq('id', id).eq('user_id', user.id);
  };

  const handleToggleStar = async (id) => {
    const target = cabinet.find((m) => m.id === id);
    if (!target || !user) return;
    const nextStarred = !target.starred;

    setCabinet((prev) => prev.map((m) => (m.id === id ? { ...m, starred: nextStarred } : m)));
    await supabase.from('medicine_cabinet').update({ starred: nextStarred }).eq('id', id).eq('user_id', user.id);
  };

  const handleUpdateSchedule = async (id, nextSchedule) => {
    if (!user) return;
    setCabinet((prev) => prev.map((m) => (m.id === id ? { ...m, schedule: nextSchedule } : m)));
    await supabase.from('medicine_cabinet').update({ schedule: nextSchedule }).eq('id', id).eq('user_id', user.id);
  };

  const handleRemoveMedication = async (id) => {
    if (!user) return;
    setCabinet((prev) => prev.filter((m) => m.id !== id));
    await supabase.from('medicine_cabinet').delete().eq('id', id).eq('user_id', user.id);
  };

  const handleTriggerInteraction = (drugB) => {
    setQueuedPrompt({
      id: Date.now(),
      text: `Are there any known drug interactions, contraindications, or safety precautions when taking ${identifiedDrug} together with ${drugB}?`,
    });
  };

  if (authLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          backgroundColor: '#F7FAF7',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1rem',
        }}
      >
        <div
          style={{
            width: '60px',
            height: '60px',
            borderRadius: '18px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #D9E8DE',
            boxShadow: '0 10px 24px -10px rgba(29, 49, 37, 0.16)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <MedLensMark size={40} />
        </div>
        <span style={{ fontSize: '0.92rem', fontWeight: '600', color: '#566B5E' }}>
          Loading MedLens...
        </span>
      </div>
    );
  }

  const displayName =
    user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';

  const effectivePage = !user && activePage !== 'home' ? 'auth' : activePage;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#F7FAF7' }}>
      {/* FLOATING LIGHT-GREEN TOP NAVIGATION BAR */}
      <header
        style={{
          position: 'sticky',
          top: '12px',
          zIndex: 40,
          width: '100%',
          maxWidth: '1340px',
          margin: '12px auto 0 auto',
          padding: '0 1.25rem',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(82, 136, 103, 0.95) 0%, rgba(105, 161, 126, 0.95) 100%)',
            backdropFilter: 'blur(14px)',
            borderRadius: '22px',
            border: '1px solid rgba(255, 255, 255, 0.25)',
            boxShadow: '0 12px 30px -14px rgba(45, 92, 64, 0.38)',
            padding: '0.65rem 1.15rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.85rem',
          }}
        >
          {/* Left Brand Pill */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            title="MedLens Home"
            className="ml-nav-pill"
            style={{
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.55rem',
              padding: '0.32rem 0.95rem 0.32rem 0.36rem',
              color: '#FFFFFF',
            }}
          >
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '9999px',
                backgroundColor: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(29, 49, 37, 0.14)',
              }}
            >
              <MedLensMark size={24} />
            </div>
            <span style={{ fontSize: '1.02rem', fontWeight: '800', letterSpacing: '-0.02em', color: '#FFFFFF' }}>
              MedLens
            </span>
          </button>

          {/* Center Navigation Pill Group */}
          <nav
            className="ml-nav-pill"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem',
              padding: '0.28rem',
              flexWrap: 'wrap',
            }}
          >
            <TopNavButton
              label="Home"
              active={effectivePage === 'home'}
              onClick={() => navigateTo('home')}
            />
            <TopNavButton
              label="Scanner & Chat"
              active={effectivePage === 'scanner'}
              onClick={() => navigateTo('scanner')}
            />
            <TopNavButton
              label="Medicine Cabinet"
              badge={user ? cabinet.length : 0}
              active={effectivePage === 'cabinet'}
              onClick={() => navigateTo('cabinet')}
            />
            <TopNavButton
              label="Recent Scans"
              badge={user ? recentScans.length : 0}
              active={effectivePage === 'recent'}
              onClick={() => navigateTo('recent')}
            />
          </nav>

          {/* Right Pill Group: Subpage Search + Auth / CTA */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            {user && effectivePage !== 'home' && effectivePage !== 'auth' && (
              <form
                onSubmit={handleTopSearchSubmit}
                className="ml-nav-pill"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0.36rem 0.85rem',
                  width: '195px',
                  gap: '0.45rem',
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.2">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="text"
                  value={topSearch}
                  onChange={(e) => setTopSearch(e.target.value)}
                  placeholder="Quick drug lookup..."
                  className="ml-topbar-search"
                  style={{
                    border: 'none',
                    background: 'transparent',
                    outline: 'none',
                    color: '#FFFFFF',
                    fontSize: '0.8rem',
                    width: '100%',
                  }}
                />
              </form>
            )}

            {user ? (
              <div
                className="ml-nav-pill"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.26rem 0.35rem 0.26rem 0.32rem',
                }}
              >
                {user.user_metadata?.avatar_url ? (
                  <img
                    src={user.user_metadata.avatar_url}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                ) : (
                  <div
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      backgroundColor: '#FFFFFF',
                      color: '#4B7D5E',
                      fontSize: '0.78rem',
                      fontWeight: '800',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                )}
                <span style={{ fontSize: '0.83rem', fontWeight: '600', color: '#FFFFFF', paddingRight: '0.15rem' }}>
                  {displayName}
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  style={{
                    border: 'none',
                    backgroundColor: '#FFFFFF',
                    color: '#1D3125',
                    fontSize: '0.76rem',
                    fontWeight: '700',
                    padding: '0.32rem 0.78rem',
                    borderRadius: '9999px',
                    cursor: 'pointer',
                  }}
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div
                className="ml-nav-pill"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  padding: '0.25rem 0.28rem 0.25rem 0.35rem',
                }}
              >
                <button
                  type="button"
                  onClick={() => navigateTo('auth')}
                  style={{
                    padding: '0.42rem 0.9rem',
                    borderRadius: '9999px',
                    border: 'none',
                    backgroundColor: 'transparent',
                    color: '#FFFFFF',
                    fontSize: '0.84rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  className="ml-btn-white"
                  onClick={() => navigateTo('scanner')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.44rem 1rem',
                    borderRadius: '9999px',
                    border: 'none',
                    backgroundColor: '#FFFFFF',
                    color: '#1D3125',
                    fontSize: '0.84rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  <span>Start free</span>
                  <span className="ml-arrow">→</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ACTIVE PAGE VIEWPORT */}
      <main
        style={{
          flex: 1,
          width: '100%',
          maxWidth: '1340px',
          margin: '0 auto',
          padding: '1.35rem 1.25rem 3.5rem 1.25rem',
        }}
      >
        {effectivePage === 'home' && <HomePage onNavigate={navigateTo} />}

        {effectivePage === 'auth' && (
          <div>
            <AuthPage
              notice={authNotice}
              returnTo="home"
              onAuthSuccess={() => navigateTo('home')}
            />
            <div style={{ textAlign: 'center', marginTop: '1.15rem' }}>
              <button
                type="button"
                onClick={() => navigateTo('home')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#566B5E',
                  fontSize: '0.86rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                }}
              >
                ← Back to Home
              </button>
            </div>
          </div>
        )}

        {user && effectivePage === 'scanner' && (
          <ScannerPage
            selectedFile={selectedFile}
            previewUrl={previewUrl}
            isScanning={isScanning}
            identifiedDrug={identifiedDrug}
            isInCabinet={isInCabinet}
            onFileChange={handleFileChange}
            onScan={handleScan}
            onManualDrugSelect={handleManualDrugSelect}
            onToggleCabinet={() => handleSendToCabinet(identifiedDrug)}
            onTriggerInteraction={handleTriggerInteraction}
            chatboxElement={
              <Chatbox
                drugName={identifiedDrug}
                externalPrompt={queuedPrompt}
                threadsByDrug={threadsByDrug}
                setThreadsByDrug={setThreadsByDrug}
              />
            }
          />
        )}

        {user && effectivePage === 'cabinet' && (
          <CabinetPage
            cabinet={cabinet}
            prefillName={prefillMedName}
            onClearPrefill={() => setPrefillMedName('')}
            onAddMedication={handleAddToCabinet}
            onToggleTaken={handleToggleTaken}
            onToggleStar={handleToggleStar}
            onUpdateSchedule={handleUpdateSchedule}
            onRemoveMedication={handleRemoveMedication}
            onOpenInChat={handleOpenDrugInChat}
          />
        )}

        {user && effectivePage === 'recent' && (
          <RecentScansPage
            recentScans={recentScans}
            cabinet={cabinet}
            identifiedDrug={identifiedDrug}
            onOpenInChat={handleOpenDrugInChat}
            onSaveToCabinet={(drugName) => handleSendToCabinet(drugName)}
            onDeleteScan={handleDeleteScan}
            onClearHistory={handleClearHistory}
            onGoToScanner={() => navigateTo('scanner')}
          />
        )}
      </main>
    </div>
  );
}

function TopNavButton({ label, badge, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`ml-topnav-btn ${active ? 'active' : ''}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.42rem',
        padding: '0.42rem 0.92rem',
        borderRadius: '9999px',
        border: 'none',
        backgroundColor: active ? '#FFFFFF' : 'transparent',
        color: active ? '#1D3125' : 'rgba(255, 255, 255, 0.92)',
        fontSize: '0.84rem',
        fontWeight: active ? '700' : '500',
        cursor: 'pointer',
      }}
    >
      <span>{label}</span>

      {typeof badge === 'number' && badge > 0 && (
        <span
          style={{
            minWidth: '18px',
            height: '18px',
            padding: '0 5px',
            borderRadius: '9999px',
            backgroundColor: active ? '#E7F3EB' : 'rgba(255, 255, 255, 0.22)',
            color: active ? '#4B7D5E' : '#FFFFFF',
            fontSize: '0.68rem',
            fontWeight: '800',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {badge}
        </span>
      )}
    </button>
  );
}