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
        const fromOAuth = sessionStorage.getItem('sagerx_post_auth_page');
        if (fromOAuth || activePageRef.current === 'auth') {
          sessionStorage.removeItem('sagerx_post_auth_page');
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
      setThreadsByDrug({});
      setSelectedFile(null);
      setPreviewUrl(null);
      setPrefillMedName('');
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

  const handleToggleActiveInCabinet = async () => {
    if (!user || !identifiedDrug || identifiedDrug.toLowerCase() === 'unknown') return;

    const existing = cabinet.find(
      (item) => item.name.toLowerCase() === identifiedDrug.toLowerCase()
    );

    if (existing) {
      await handleRemoveMedication(existing.id);
    } else {
      await handleAddToCabinet(identifiedDrug, 'As directed');
    }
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
          backgroundColor: '#F4F5F0',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1rem',
        }}
      >
        <div
          style={{
            width: '52px',
            height: '52px',
            borderRadius: '15px',
            background: 'linear-gradient(135deg, #2D4337 0%, #526E5D 100%)',
            color: '#FCFDF9',
            fontWeight: '800',
            fontSize: '1.4rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          S
        </div>
        <span style={{ fontSize: '0.92rem', fontWeight: '600', color: '#56655B' }}>
          Loading SageRx...
        </span>
      </div>
    );
  }

  const displayName =
    user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';

  const pageLabels = {
    home: 'Home Overview',
    recent: 'Recent Scans',
    scanner: 'Scanner & AI Chat',
    cabinet: 'Medicine Cabinet',
    auth: 'Sign In Required',
  };

  const effectivePage = !user && activePage !== 'home' ? 'auth' : activePage;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#F4F5F0' }}>
      {/* LEFT FOREST SAGE DASHBOARD ICON RAIL */}
      <aside
        style={{
          width: '82px',
          backgroundColor: '#2D4337',
          color: '#FCFDF9',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '1.5rem 0',
          position: 'sticky',
          top: 0,
          height: '100vh',
          flexShrink: 0,
          zIndex: 40,
          boxShadow: '4px 0 20px rgba(31, 45, 36, 0.08)',
        }}
      >
        <button
          type="button"
          onClick={() => navigateTo('home')}
          title="SageRx Home"
          style={{ background: 'none', border: 'none', cursor: 'pointer', textAlign: 'center', marginBottom: '2.5rem', padding: 0 }}
        >
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '13px',
              background: 'linear-gradient(135deg, #6D8B74 0%, #9BB39E 100%)',
              color: '#1F2D24',
              fontWeight: '800',
              fontSize: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 0.35rem auto',
            }}
          >
            S
          </div>
          <span style={{ fontSize: '0.72rem', fontWeight: '700', letterSpacing: '0.4px', color: '#DCE1D5' }}>
            MedLens
          </span>
        </button>

        {/* Main 4 Page Icons */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', flex: 1 }}>
          <SidebarIconButton
            label="Home"
            active={effectivePage === 'home'}
            onClick={() => navigateTo('home')}
          >
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 10.5L12 3l9 7.5" />
              <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
              <path d="M9 21v-6h6v6" />
            </svg>
          </SidebarIconButton>

          <SidebarIconButton
            label={user ? 'Recent Scans' : 'Recent Scans (Sign in)'}
            badge={user ? recentScans.length : 0}
            active={effectivePage === 'recent'}
            onClick={() => navigateTo('recent')}
          >
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
              <path d="M12 7v5l3 2" />
            </svg>
          </SidebarIconButton>

          <SidebarIconButton
            label={user ? 'Scanner & Chat' : 'Scanner & Chat (Sign in)'}
            active={effectivePage === 'scanner'}
            onClick={() => navigateTo('scanner')}
          >
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 7V5a2 2 0 0 1 2-2h2" />
              <path d="M17 3h2a2 2 0 0 1 2 2v2" />
              <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
              <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
              <line x1="7" y1="12" x2="17" y2="12" />
            </svg>
          </SidebarIconButton>

          <SidebarIconButton
            label={user ? 'Medicine Cabinet' : 'Medicine Cabinet (Sign in)'}
            badge={user ? cabinet.length : 0}
            active={effectivePage === 'cabinet'}
            onClick={() => navigateTo('cabinet')}
          >
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="7" width="18" height="14" rx="3" />
              <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              <line x1="12" y1="11" x2="12" y2="17" />
              <line x1="9" y1="14" x2="15" y2="14" />
            </svg>
          </SidebarIconButton>
        </nav>

        {/* Bottom Auth / Sign Out Icon */}
        {user ? (
          <SidebarIconButton label="Sign Out" active={false} onClick={handleSignOut}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </SidebarIconButton>
        ) : (
          <SidebarIconButton label="Sign In" active={effectivePage === 'auth'} onClick={() => navigateTo('auth')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </SidebarIconButton>
        )}
      </aside>

      {/* RIGHT WORKSPACE AREA */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        {/* TOP UTILITY BAR */}
        <header
          style={{
            padding: '1.1rem 2.25rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            borderBottom: '1px solid #E4E8DD',
            backgroundColor: 'rgba(244, 245, 240, 0.9)',
            backdropFilter: 'blur(8px)',
            position: 'sticky',
            top: 0,
            zIndex: 30,
          }}
        >
          {user && effectivePage !== 'home' && effectivePage !== 'auth' && (
            <form
              onSubmit={handleTopSearchSubmit}
              style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#EFECE3',
                border: '1px solid #DFD9C8',
                borderRadius: '9999px',
                padding: '0.45rem 1.1rem',
                width: '100%',
                maxWidth: '360px',
                gap: '0.6rem',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#69776D" strokeWidth="2.2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                value={topSearch}
                onChange={(e) => setTopSearch(e.target.value)}
                placeholder="Search medication & open chat..."
                style={{ border: 'none', background: 'transparent', outline: 'none', color: '#1F2D24', fontSize: '0.88rem', width: '100%' }}
              />
            </form>
          )}

          {/* Page Indicator + Account Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', marginLeft: 'auto' }}>
            <span style={{ fontSize: '0.84rem', fontWeight: '600', color: '#56655B' }}>
              {pageLabels[effectivePage]}
            </span>

            {user ? (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  backgroundColor: '#FCFDF9',
                  border: '1px solid #DCE1D5',
                  padding: '0.32rem 0.55rem 0.32rem 0.4rem',
                  borderRadius: '9999px',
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
                      backgroundColor: '#2D4337',
                      color: '#FCFDF9',
                      fontSize: '0.78rem',
                      fontWeight: '700',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                )}
                <span style={{ fontSize: '0.84rem', fontWeight: '600', color: '#1F2D24' }}>
                  {displayName}
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  style={{
                    border: 'none',
                    backgroundColor: '#EEF0E8',
                    color: '#56655B',
                    fontSize: '0.74rem',
                    fontWeight: '600',
                    padding: '0.28rem 0.65rem',
                    borderRadius: '9999px',
                    cursor: 'pointer',
                  }}
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => navigateTo('auth')}
                style={{
                  padding: '0.48rem 1.15rem',
                  borderRadius: '9999px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #2D4337 0%, #3A5445 100%)',
                  color: '#FCFDF9',
                  fontSize: '0.84rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                }}
              >
                Sign In
              </button>
            )}
          </div>
        </header>

        {/* ACTIVE PAGE VIEWPORT */}
        <main style={{ flex: 1, width: '100%', maxWidth: '1320px', margin: '0 auto', padding: '2rem 2.25rem 3.5rem 2.25rem' }}>
          {effectivePage === 'home' && (
            <HomePage
              onNavigate={navigateTo}
              identifiedDrug={user ? identifiedDrug : ''}
              cabinet={user ? cabinet : []}
              recentScans={user ? recentScans : []}
              onOpenDrugInChat={handleOpenDrugInChat}
            />
          )}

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
                    color: '#56655B',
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
    </div>
  );
}

function SidebarIconButton({ label, badge, active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`sagerx-rail-btn ${active ? 'active' : ''}`}
      style={{
        position: 'relative',
        width: '48px',
        height: '48px',
        borderRadius: '14px',
        border: 'none',
        backgroundColor: active ? '#6D8B74' : 'transparent',
        color: active ? '#FCFDF9' : '#B8C4BA',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        transition: 'all 0.18s ease',
        boxShadow: active ? '0 6px 14px rgba(15, 28, 21, 0.28)' : 'none',
      }}
    >
      {children}

      {typeof badge === 'number' && badge > 0 && (
        <span
          style={{
            position: 'absolute',
            top: '5px',
            right: '5px',
            minWidth: '16px',
            height: '16px',
            padding: '0 4px',
            borderRadius: '9999px',
            backgroundColor: active ? '#FCFDF9' : '#526E5D',
            color: active ? '#2D4337' : '#FCFDF9',
            fontSize: '0.62rem',
            fontWeight: '800',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {badge}
        </span>
      )}

      <span className="sagerx-rail-tooltip">{label}</span>
    </button>
  );
}