// PENTING: JIKA SKRIN PUTIH, PASTIKAN FAIL "package.json" TELAH DIBUAT.
// Kod ini memerlukan 'firebase' dalam dependencies package.json.

import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged, signInWithCustomToken } from 'firebase/auth';
import { getFirestore, collection, addDoc, query, onSnapshot } from 'firebase/firestore';

// --- 1. RUANGAN KONFIGURASI FIREBASE (UNTUK STACKBLITZ) ---
// Arahan: Jika anda menyalin kod ini ke StackBlitz, sila padam "GANTI..." dan masukkan info sebenar.
const manualConfig = {
  apiKey: "AIzaSyBLXJjJ4xFrErf7KnOrpri1D8_l86I0-AQ",
  authDomain: "sistembukusdara.firebaseapp.com",
  projectId: "sistembukusdara",
  storageBucket: "sistembukusdara.firebasestorage.app",
  messagingSenderId: "390977162224",
  appId: "1:390977162224:web:d44470d20786a72c282b35",
  measurementId: "G-6KD98KG7R8"
};

// --- 2. IKON (SVG MANUAL - TIADA INSTALL DIPERLUKAN) ---
const Camera = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>;
const Upload = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>;
const FileText = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>;
const CheckCircle = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>;
const Search = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>;
const User = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
const X = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const ImageIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>;
const Menu = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>;
const Smartphone = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>;
const AlertTriangle = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>;

// --- 3. INITIALIZATION (SMART DETECTION) ---
let app, auth, db, appId;
let initError = null;

try {
  let firebaseConfig = manualConfig;
  appId = "sekolah-buku-2026-v1"; // ID Default

  // 1. Semak jika kita berada dalam Environment AI ini
  if (typeof __firebase_config !== 'undefined' && __firebase_config) {
     firebaseConfig = JSON.parse(__firebase_config);
     appId = typeof __app_id !== 'undefined' ? __app_id : appId;
  } else {
    // 2. Jika tiada config AI (StackBlitz), semak adakah user dah isi API Key?
    if (firebaseConfig.apiKey && firebaseConfig.apiKey.includes("GANTI")) {
        throw new Error("Sila isi 'manualConfig' di baris 10 dengan API Key sebenar dari Firebase Console anda.");
    }
  }

  // Inisialisasi Firebase
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);

} catch (e) {
  console.error("Firebase Init Error:", e);
  initError = e.message;
}

// --- Data Struktur Kelas ---
const SENARAI_KELAS = {
  "Tingkatan 1": ["1UM", "1UPM", "1UKM", "1USM", "1UTM", "1UUM"],
  "Tingkatan 2": ["2UM", "2UPM", "2UKM", "2USM", "2UTM", "2UUM"],
  "Tingkatan 3": ["3UM", "3UPM", "3UKM", "3USM", "3UTM", "3UUM"],
  "Tingkatan 4": ["4UM", "4UPM", "4UKM", "4USM", "4UTM", "4UUM"],
  "Tingkatan 5": ["5UM", "5UPM", "5UKM", "5USM", "5UTM", "5UUM", "5UITM"]
};

// --- Komponen Utama ---
export default function SistemRekodBuku() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('borang');
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dataError, setDataError] = useState(null);

  // Paparan Ralat Kritikal (Jika API Key Salah/Tiada)
  if (initError) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center bg-red-50 p-6 text-center"
        style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fef2f2', padding: '20px', fontFamily: 'sans-serif' }}
      >
        <div 
            className="max-w-md bg-white p-6 rounded-xl shadow-lg border border-red-100"
            style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', border: '1px solid #fee2e2', maxWidth: '400px' }}
        >
          <div className="bg-red-100 text-red-600 p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: '#fee2e2', color: '#dc2626', width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-bold text-red-800 mb-2" style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#991b1b', marginBottom: '8px' }}>Konfigurasi Diperlukan</h1>
          <p className="text-slate-600 mb-4 text-sm" style={{ color: '#475569', marginBottom: '16px' }}>{initError}</p>
          <div className="bg-slate-100 p-3 rounded text-left text-xs font-mono text-slate-700 overflow-x-auto" style={{ backgroundColor: '#f1f5f9', padding: '12px', borderRadius: '4px', textAlign: 'left', fontFamily: 'monospace', fontSize: '12px', color: '#334155' }}>
            Edit fail <strong>App.jsx</strong> dan cari:<br/>
            <code>const manualConfig = {'{...}'}</code>
          </div>
        </div>
      </div>
    );
  }

  // Auth Initialization
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
           await signInWithCustomToken(auth, __initial_auth_token);
        } else {
           await signInAnonymously(auth);
        }
      } catch (err) {
        console.error("Auth Error:", err);
        setDataError("Gagal log masuk. Sila muat semula.");
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
        setUser(u);
    });
    return () => unsubscribe();
  }, []);

  // Data Fetching
  useEffect(() => {
    if (!user) return;

    try {
      const q = query(collection(db, 'artifacts', appId, 'public', 'data', 'rekod_buku_2026'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        try {
          const data = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          data.sort((a, b) => (b.tarikh?.seconds || 0) - (a.tarikh?.seconds || 0));
          setSubmissions(data);
          setLoading(false);
          setDataError(null);
        } catch (processErr) {
          console.error("Error processing data:", processErr);
        }
      }, (error) => {
        console.error("Firestore Error:", error);
        setLoading(false);
        setDataError("Gagal menyambung ke pangkalan data. Periksa internet anda.");
      });
      return () => unsubscribe();
    } catch (err) {
      console.error("Query Error:", err);
      setLoading(false);
    }
  }, [user]);

  // Inline styles for main container
  const mainContainerStyle = {
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    color: '#1e293b',
    fontFamily: 'sans-serif',
    paddingBottom: '80px' // Space for bottom nav on mobile
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-24 md:pb-0" style={mainContainerStyle}>
      {/* Header */}
      <header 
        className="bg-blue-900 text-white p-4 shadow-lg sticky top-0 z-50"
        style={{ backgroundColor: '#1e3a8a', color: 'white', padding: '16px', position: 'sticky', top: 0, zIndex: 50, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
      >
        <div className="max-w-4xl mx-auto" style={{ maxWidth: '896px', margin: '0 auto' }}>
          <div className="flex justify-between items-center mb-1 md:mb-0" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="flex items-center space-x-3" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="bg-white/10 p-2 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.1)', padding: '8px', borderRadius: '8px' }}>
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-lg font-bold leading-tight" style={{ fontSize: '1.125rem', fontWeight: 'bold' }}>
                    Sistem Buku 2026
                </h1>
                <p className="text-xs text-blue-200 hidden md:block" style={{ fontSize: '0.75rem', color: '#bfdbfe' }}>Koperasi SMK Dato' Abdul Rahman Andak</p>
              </div>
            </div>
            
            {/* Desktop Nav */}
            <nav className="hidden md:flex space-x-1 bg-white/10 p-1 rounded-lg" style={{ display: 'none' }}>
              <button onClick={() => setActiveTab('borang')}>Borang</button>
            </nav>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Nav */}
      <div 
        className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-lg z-50 flex justify-around p-2 pb-safe"
        style={{ position: 'fixed', bottom: 0, left: 0, right: 0, backgroundColor: 'white', borderTop: '1px solid #e2e8f0', boxShadow: '0 -4px 6px -1px rgba(0,0,0,0.1)', zIndex: 50, display: 'flex', justifyContent: 'space-around', padding: '8px' }}
      >
        <button 
          onClick={() => setActiveTab('borang')}
          className={`flex flex-col items-center p-2 rounded-lg w-full transition-colors ${activeTab === 'borang' ? 'text-blue-600 bg-blue-50' : 'text-slate-400'}`}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '8px', width: '100%', border: 'none', background: activeTab === 'borang' ? '#eff6ff' : 'transparent', color: activeTab === 'borang' ? '#2563eb' : '#94a3b8' }}
        >
          <Smartphone className="w-6 h-6 mb-1" />
          <span className="text-xs font-medium" style={{ fontSize: '12px', fontWeight: 500 }}>Borang</span>
        </button>
        <button 
          onClick={() => setActiveTab('admin')}
          className={`flex flex-col items-center p-2 rounded-lg w-full transition-colors ${activeTab === 'admin' ? 'text-blue-600 bg-blue-50' : 'text-slate-400'}`}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '8px', width: '100%', border: 'none', background: activeTab === 'admin' ? '#eff6ff' : 'transparent', color: activeTab === 'admin' ? '#2563eb' : '#94a3b8' }}
        >
          <Menu className="w-6 h-6 mb-1" />
          <span className="text-xs font-medium" style={{ fontSize: '12px', fontWeight: 500 }}>Rekod</span>
        </button>
      </div>

      {/* Content */}
      <main className="max-w-4xl mx-auto p-4 md:p-6" style={{ maxWidth: '896px', margin: '0 auto', padding: '16px' }}>
        {dataError && (
          <div className="mb-4 bg-orange-50 border border-orange-200 text-orange-700 px-4 py-3 rounded-lg flex items-center gap-3" style={{ marginBottom: '16px', backgroundColor: '#fff7ed', border: '1px solid #fed7aa', color: '#c2410c', padding: '12px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm font-medium">{dataError}</p>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-12 text-slate-400" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 0', color: '#94a3b8' }}>
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-900 mb-2" style={{ width: '32px', height: '32px', borderRadius: '50%', borderBottom: '2px solid #1e3a8a', marginBottom: '8px' }}></div>
            <p className="text-sm">Memuatkan Sistem...</p>
          </div>
        ) : (
          <>
            <div style={{ display: activeTab === 'borang' ? 'block' : 'none' }}>
              <BorangSubmission user={user} appId={appId} />
            </div>
            <div style={{ display: activeTab === 'admin' ? 'block' : 'none' }}>
              <AdminDashboard data={submissions} />
            </div>
          </>
        )}
      </main>
    </div>
  );
}

// --- Komponen: Borang ---
function BorangSubmission({ user, appId }) {
  const [formData, setFormData] = useState({
    namaMurid: '',
    tingkatan: '',
    kelas: '',
    namaPenjaga: '',
    noTelefon: '',
  });
  const [imgResit, setImgResit] = useState(null);
  const [imgSenarai, setImgSenarai] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const processImage = (file, callback) => {
    if (!file) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800;
        let width = img.width;
        let height = img.height;
        if (width > MAX_WIDTH) {
          height *= MAX_WIDTH / width;
          width = MAX_WIDTH;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        callback(canvas.toDataURL('image/jpeg', 0.6));
      };
    };
  };

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      processImage(file, (base64) => {
        if (type === 'resit') setImgResit(base64);
        if (type === 'senarai') setImgSenarai(base64);
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.namaMurid.trim() || !formData.tingkatan || !formData.kelas || !imgResit) {
      return alert("Sila lengkapkan maklumat wajib.");
    }

    if (!user) return alert("Sistem sedang memuatkan pengesahan pengguna...");

    setIsSubmitting(true);
    const recordData = {
        ...formData,
        namaMurid: formData.namaMurid.toUpperCase(),
        resitImage: imgResit,
        senaraiImage: imgSenarai || null,
        tarikh: new Date(),
        status: 'Dalam Semakan',
        submittedBy: user.uid
    };

    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'rekod_buku_2026'), recordData);
      setSuccess(true);
      setFormData({ namaMurid: '', tingkatan: '', kelas: '', namaPenjaga: '', noTelefon: '' });
      setImgResit(null);
      setImgSenarai(null);
      window.scrollTo(0, 0);
    } catch (err) {
      alert("Gagal menghantar. Sila periksa sambungan internet anda.");
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Inline styles for form elements
  const inputStyle = { width: '100%', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '16px' };
  const labelStyle = { display: 'block', fontSize: '14px', fontWeight: 500, color: '#334155', marginBottom: '4px' };

  if (success) {
    return (
      <div className="bg-white rounded-xl shadow-md p-8 text-center max-w-lg mx-auto mt-4 md:mt-10" style={{ backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', padding: '32px', textAlign: 'center', margin: '16px auto', maxWidth: '512px' }}>
        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4" style={{ width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', backgroundColor: '#dcfce7', color: '#16a34a' }}>
          <CheckCircle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2" style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1e293b', marginBottom: '8px' }}>
            Berjaya Disimpan!
        </h2>
        <p className="text-slate-600 mb-6" style={{ color: '#475569', marginBottom: '24px' }}>
            Rekod murid telah berjaya dihantar ke dalam sistem.
        </p>
        <button 
          onClick={() => setSuccess(false)}
          className="bg-blue-600 text-white w-full md:w-auto px-8 py-3 rounded-lg font-medium hover:bg-blue-700 transition"
          style={{ backgroundColor: '#2563eb', color: 'white', width: '100%', padding: '12px 32px', borderRadius: '8px', fontWeight: 500, border: 'none', cursor: 'pointer' }}
        >
          Hantar Borang Lain
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-6" style={{ backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 1px 2px 0 rgba(0,0,0,0.05)', border: '1px solid #e2e8f0', overflow: 'hidden', marginBottom: '24px' }}>
      <div className="p-4 border-b flex items-center gap-2 bg-blue-50 border-blue-100" style={{ padding: '16px', borderBottom: '1px solid', backgroundColor: '#eff6ff', borderColor: '#dbeafe', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <User className="w-5 h-5 text-blue-600" />
        <h2 className="font-semibold text-blue-800" style={{ fontWeight: 600, color: '#1e40af' }}>
            Butiran Pelajar
        </h2>
      </div>
      
      <form onSubmit={handleSubmit} className="p-4 md:p-6 grid gap-5" style={{ padding: '16px', display: 'grid', gap: '20px' }}>
        <div className="grid md:grid-cols-2 gap-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
          <div>
            <label style={labelStyle}>Tingkatan</label>
            <select
              value={formData.tingkatan}
              onChange={(e) => setFormData({...formData, tingkatan: e.target.value, kelas: ''})}
              style={{...inputStyle, backgroundColor: 'white'}}
              required
            >
              <option value="">Pilih Tingkatan</option>
              {Object.keys(SENARAI_KELAS).map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Kelas</label>
            <select
              value={formData.kelas}
              onChange={(e) => setFormData({...formData, kelas: e.target.value})}
              disabled={!formData.tingkatan}
              style={{...inputStyle, backgroundColor: !formData.tingkatan ? '#f1f5f9' : 'white'}}
              required
            >
              <option value="">Pilih Kelas</option>
              {formData.tingkatan && SENARAI_KELAS[formData.tingkatan].map(k => (
                <option key={k} value={k}>{k}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label style={labelStyle}>Nama Penuh Murid</label>
          <input
            type="text"
            placeholder="NAMA PENUH (HURUF BESAR)"
            value={formData.namaMurid}
            onChange={(e) => setFormData({...formData, namaMurid: e.target.value.toUpperCase()})}
            style={inputStyle}
            required
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
          <div>
            <label style={labelStyle}>Nama Penjaga</label>
            <input
              type="text"
              value={formData.namaPenjaga}
              onChange={(e) => setFormData({...formData, namaPenjaga: e.target.value})}
              style={inputStyle}
              required
            />
          </div>
          <div>
            <label style={labelStyle}>No. Telefon</label>
            <input
              type="tel"
              value={formData.noTelefon}
              onChange={(e) => setFormData({...formData, noTelefon: e.target.value})}
              style={inputStyle}
              placeholder="0123456789"
              required
            />
          </div>
        </div>

        <div className="border-t border-slate-200 my-1" style={{ borderTop: '1px solid #e2e8f0', margin: '4px 0' }}></div>

        <div className="grid md:grid-cols-2 gap-4 md:gap-6" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
          <div style={{ border: `2px dashed ${imgResit ? '#93c5fd' : '#cbd5e1'}`, borderRadius: '12px', padding: '16px', backgroundColor: imgResit ? '#eff6ff' : '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            <h3 className="font-semibold text-slate-700 mb-2 flex items-center gap-2 text-sm" style={{ fontWeight: 600, color: '#334155', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
              <Camera className="w-4 h-4" /> Bukti Resit <span className="text-red-500" style={{ color: '#ef4444' }}>*</span>
            </h3>
            {imgResit ? (
              <div className="relative w-full h-48 group" style={{ position: 'relative', width: '100%', height: '192px' }}>
                <img src={imgResit} alt="Resit" className="w-full h-full object-contain rounded-lg shadow-sm bg-white" style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '8px', backgroundColor: 'white' }} />
                <button 
                  type="button"
                  onClick={() => setImgResit(null)}
                  style={{ position: 'absolute', top: '8px', right: '8px', backgroundColor: '#ef4444', color: 'white', padding: '8px', borderRadius: '9999px', border: 'none', cursor: 'pointer' }}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <label style={{ cursor: 'pointer', width: '100%', height: '128px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                <Upload className="w-8 h-8 mb-2 text-slate-400" />
                <span className="text-sm font-medium text-blue-600" style={{ fontSize: '14px', fontWeight: 500, color: '#2563eb' }}>Ambil Gambar</span>
                <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'resit')} className="hidden" style={{ display: 'none' }} required />
              </label>
            )}
          </div>

          <div style={{ border: `2px dashed ${imgSenarai ? '#93c5fd' : '#cbd5e1'}`, borderRadius: '12px', padding: '16px', backgroundColor: imgSenarai ? '#eff6ff' : '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            <h3 className="font-semibold text-slate-700 mb-2 flex items-center gap-2 text-sm" style={{ fontWeight: 600, color: '#334155', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
              <FileText className="w-4 h-4" /> Senarai Buku
            </h3>
            {imgSenarai ? (
              <div style={{ position: 'relative', width: '100%', height: '192px' }}>
                <img src={imgSenarai} alt="Senarai" style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '8px', backgroundColor: 'white' }} />
                <button type="button" onClick={() => setImgSenarai(null)} style={{ position: 'absolute', top: '8px', right: '8px', backgroundColor: '#ef4444', color: 'white', padding: '8px', borderRadius: '9999px', border: 'none', cursor: 'pointer' }}><X className="w-5 h-5" /></button>
              </div>
            ) : (
              <label style={{ cursor: 'pointer', width: '100%', height: '128px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                <Upload className="w-8 h-8 mb-2 text-slate-400" />
                <span className="text-sm font-medium text-blue-600" style={{ fontSize: '14px', fontWeight: 500, color: '#2563eb' }}>Ambil Gambar</span>
                <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'senarai')} style={{ display: 'none' }} />
              </label>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className={`mt-2 w-full py-3.5 px-6 rounded-lg text-white font-semibold text-lg shadow-md transition-all ${isSubmitting ? 'bg-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
          style={{ marginTop: '8px', width: '100%', padding: '14px 24px', borderRadius: '8px', color: 'white', fontWeight: 600, fontSize: '18px', border: 'none', cursor: isSubmitting ? 'not-allowed' : 'pointer', backgroundColor: isSubmitting ? '#94a3b8' : '#2563eb' }}
        >
          {isSubmitting ? 'Sedang Hantar...' : 'Hantar Borang'}
        </button>
      </form>
    </div>
  );
}

// --- Komponen: Admin ---
function AdminDashboard({ data }) {
  const [filterClass, setFilterClass] = useState('Semua');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRecord, setSelectedRecord] = useState(null);

  const allClasses = Object.values(SENARAI_KELAS).flat();
  const safeData = Array.isArray(data) ? data : [];

  const filteredData = safeData.filter(record => {
    if (!record) return false;
    const matchClass = filterClass === 'Semua' || record.kelas === filterClass;
    const nameMatch = record.namaMurid ? record.namaMurid.toLowerCase().includes(searchTerm.toLowerCase()) : false;
    return matchClass && nameMatch;
  });

  return (
    <div className="space-y-4 md:space-y-6 mb-20" style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '80px' }}>
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-4 justify-between items-center" style={{ backgroundColor: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div className="relative w-full md:w-64" style={{ position: 'relative', width: '100%', minWidth: '200px' }}>
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', width: '16px', height: '16px' }} />
          <input
            type="text"
            placeholder="Cari Nama..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-lg"
            style={{ width: '100%', paddingLeft: '36px', paddingRight: '16px', paddingTop: '10px', paddingBottom: '10px', border: '1px solid #cbd5e1', borderRadius: '8px' }}
          />
        </div>
        <select
          value={filterClass}
          onChange={(e) => setFilterClass(e.target.value)}
          className="w-full md:w-48 p-2.5 border border-slate-300 rounded-lg bg-white"
          style={{ width: '100%', padding: '10px', border: '1px solid #cbd5e1', borderRadius: '8px', backgroundColor: 'white' }}
        >
          <option value="Semua">Semua Kelas</option>
          {allClasses.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden" style={{ display: window.innerWidth > 768 ? 'block' : 'none', backgroundColor: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <table className="w-full text-sm text-left" style={{ width: '100%', fontSize: '14px', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead className="bg-slate-50 border-b" style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
            <tr>
              <th className="px-4 py-3" style={{ padding: '12px 16px' }}>Tarikh</th>
              <th className="px-4 py-3" style={{ padding: '12px 16px' }}>Nama</th>
              <th className="px-4 py-3" style={{ padding: '12px 16px' }}>Kelas</th>
              <th className="px-4 py-3 text-center" style={{ padding: '12px 16px', textAlign: 'center' }}>Bukti</th>
              <th className="px-4 py-3 text-right" style={{ padding: '12px 16px', textAlign: 'right' }}>Tindakan</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredData.map((record) => (
              <tr key={record.id} className="hover:bg-blue-50/50" style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td className="px-4 py-3" style={{ padding: '12px 16px' }}>{record.tarikh?.seconds ? new Date(record.tarikh.seconds * 1000).toLocaleDateString() : 'Baru'}</td>
                <td className="px-4 py-3 font-medium" style={{ padding: '12px 16px', fontWeight: 500 }}>{record.namaMurid}</td>
                <td className="px-4 py-3" style={{ padding: '12px 16px' }}><span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs" style={{ backgroundColor: '#dbeafe', color: '#1d4ed8', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>{record.kelas}</span></td>
                <td className="px-4 py-3 text-center" style={{ padding: '12px 16px', textAlign: 'center' }}>{record.resitImage && <ImageIcon className="w-4 h-4 text-green-500 mx-auto" />}</td>
                <td className="px-4 py-3 text-right" style={{ padding: '12px 16px', textAlign: 'right' }}>
                  <button onClick={() => setSelectedRecord(record)} className="text-blue-600 hover:underline font-semibold text-xs" style={{ color: '#2563eb', fontWeight: 600, fontSize: '12px', border: 'none', background: 'none', cursor: 'pointer' }}>LIHAT</button>
                </td>
              </tr>
            ))}
            {filteredData.length === 0 && <tr><td colSpan="5" className="p-4 text-center" style={{ padding: '16px', textAlign: 'center', color: '#64748b' }}>Tiada rekod.</td></tr>}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden flex flex-col gap-3" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {filteredData.map((record) => (
            <div key={record.id} className="bg-white p-4 rounded-xl border shadow-sm" style={{ backgroundColor: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 2px 0 rgba(0,0,0,0.05)', cursor: 'pointer' }} onClick={() => setSelectedRecord(record)}>
              <div className="flex justify-between items-start mb-2" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <div><h3 className="font-bold text-sm" style={{ fontWeight: 'bold', fontSize: '14px' }}>{record.namaMurid}</h3><p className="text-xs text-slate-500" style={{ fontSize: '12px', color: '#64748b' }}>{record.namaPenjaga}</p></div>
                <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-bold" style={{ backgroundColor: '#dbeafe', color: '#1d4ed8', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>{record.kelas}</span>
              </div>
              <div className="flex justify-between items-center mt-3 border-t pt-2" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', borderTop: '1px solid #f1f5f9', paddingTop: '8px' }}>
                <span className="text-xs text-slate-400" style={{ fontSize: '12px', color: '#94a3b8' }}>{record.tarikh?.seconds ? new Date(record.tarikh.seconds * 1000).toLocaleDateString() : 'Baru'}</span>
                <button className="text-blue-600 text-xs font-bold flex items-center gap-1" style={{ color: '#2563eb', fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px', border: 'none', background: 'none' }}>LIHAT <CheckCircle className="w-3 h-3" /></button>
              </div>
            </div>
        ))}
        {filteredData.length === 0 && <div className="text-center p-8 text-slate-500" style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>Tiada rekod dijumpai.</div>}
      </div>

      {/* Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4 backdrop-blur-sm" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" style={{ backgroundColor: 'white', borderRadius: '16px', width: '100%', maxWidth: '512px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="p-4 border-b flex justify-between items-center sticky top-0 bg-white" style={{ padding: '16px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, backgroundColor: 'white' }}>
              <h3 className="font-bold">Butiran Rekod</h3>
              <button onClick={() => setSelectedRecord(null)} style={{ border: 'none', background: 'none', cursor: 'pointer' }}><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-4" style={{ padding: '20px', display: 'grid', gap: '16px' }}>
              <div><label className="text-xs font-bold text-slate-500" style={{ fontSize: '12px', fontWeight: 'bold', color: '#64748b' }}>NAMA</label><div className="font-bold">{selectedRecord.namaMurid}</div></div>
              <div className="grid grid-cols-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div><label className="text-xs font-bold text-slate-500" style={{ fontSize: '12px', fontWeight: 'bold', color: '#64748b' }}>KELAS</label><div>{selectedRecord.kelas}</div></div>
                  <div><label className="text-xs font-bold text-slate-500" style={{ fontSize: '12px', fontWeight: 'bold', color: '#64748b' }}>TELEFON</label><div>{selectedRecord.noTelefon}</div></div>
              </div>
              <div>
                 <label className="text-xs font-bold text-slate-500 mb-2 block" style={{ fontSize: '12px', fontWeight: 'bold', color: '#64748b', marginBottom: '8px', display: 'block' }}>RESIT</label>
                 <img src={selectedRecord.resitImage} className="w-full rounded bg-slate-100" style={{ width: '100%', borderRadius: '8px', backgroundColor: '#f1f5f9' }} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}