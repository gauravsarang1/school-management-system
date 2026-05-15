import { useState, useEffect, FormEvent } from 'react';
import { MapPin, School, Plus, Loader2, Navigation, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SchoolData {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  distance?: number;
}

export default function App() {
  const [schools, setSchools] = useState<SchoolData[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [userLocation, setUserLocation] = useState({ lat: 17.385, lng: 78.4867 });
  const [message, setMessage] = useState({ text: '', type: '' });
  const [dbConnected, setDbConnected] = useState<boolean | null>(null);

  const checkHealth = async () => {
    try {
      const response = await fetch('/api/health');
      const data = await response.json();
      setDbConnected(data.database === 'connected');
    } catch (error) {
      setDbConnected(false);
    }
  };

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    latitude: '',
    longitude: ''
  });

  const fetchSchools = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/schools/listSchools?latitude=${userLocation.lat}&longitude=${userLocation.lng}`);
      const data = await response.json();
      if (data.success) {
        setSchools(data.data);
      } else {
        setMessage({ text: data.message || 'Failed to fetch schools', type: 'error' });
      }
    } catch (error) {
      setMessage({ text: 'Error connecting to server. Is the database configured?', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkHealth();
    fetchSchools();
  }, [userLocation]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ text: '', type: '' });

    try {
      const response = await fetch('/api/schools/addSchool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          address: formData.address,
          latitude: parseFloat(formData.latitude),
          longitude: parseFloat(formData.longitude)
        })
      });

      const data = await response.json();
      if (data.success) {
        setMessage({ text: 'School added successfully!', type: 'success' });
        setFormData({ name: '', address: '', latitude: '', longitude: '' });
        fetchSchools();
      } else {
        setMessage({ text: data.message || 'Validation failed', type: 'error' });
      }
    } catch (error) {
      setMessage({ text: 'Error adding school', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleUseCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setMessage({ text: 'Using current location for list', type: 'success' });
      }, () => {
        setMessage({ text: 'Geolocation failed', type: 'error' });
      });
    }
  };

  return (
    <div className="min-h-screen bg-surface-bg text-text-primary flex flex-col font-sans">
      {dbConnected === false && (
        <div className="bg-rose-500/10 border-b border-rose-500/20 px-8 py-2 flex items-center justify-between text-rose-400">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></div>
            <p className="text-[10px] font-bold uppercase tracking-widest">Database Offline: Connection Refused</p>
          </div>
          <div className="flex items-center gap-4">
            <p className="text-[9px] hidden sm:block opacity-70">Check DB_HOST & DB_PASSWORD in Secrets</p>
            <button 
              onClick={checkHealth}
              className="px-2 py-0.5 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 rounded text-[9px] font-bold uppercase transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      )}
      {/* Header Section */}
      <header className="h-16 border-b border-border-main flex items-center justify-between px-8 bg-surface-panel">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-brand-blue rounded flex items-center justify-center font-bold text-white shadow-lg shadow-blue-900/20">S</div>
          <h1 className="text-lg font-semibold tracking-tight">School Management <span className="text-brand-blue">API System</span></h1>
          <span className="hidden sm:inline-block px-2 py-0.5 bg-surface-sidebar border border-border-main text-[10px] text-text-secondary rounded uppercase tracking-widest font-mono">v1.0.0-prod</span>
        </div>
        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-[10px] text-text-dim font-mono uppercase tracking-wider">Server: Live</span>
          </div>
          <div className="flex items-center gap-2 text-text-dim text-xs">
            <span className="font-mono">PORT 3000</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1400px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-px bg-border-main">
        {/* Left Section: Info & Form */}
        <section className="lg:col-span-4 bg-surface-sidebar p-8 flex flex-col gap-8 border-r border-border-main lg:border-r-0">
          <div>
            <h2 className="text-[11px] font-bold text-text-dim uppercase tracking-widest mb-6">Database Ingestion</h2>
            
            {message.text && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`mb-6 p-3 rounded border text-xs font-medium flex items-start gap-2 ${
                  message.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                }`}
              >
                <Info size={14} className="mt-0.5 shrink-0" />
                <p>{message.text}</p>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-text-dim uppercase tracking-tight ml-1">
                  Entity Name
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2 border border-border-main bg-surface-panel focus:border-brand-blue outline-none transition-all rounded text-sm placeholder:text-text-dim/50"
                  placeholder="e.g. ABC Public School"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-text-dim uppercase tracking-tight ml-1">
                  Physical Location
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2 border border-border-main bg-surface-panel focus:border-brand-blue outline-none transition-all rounded text-sm placeholder:text-text-dim/50"
                  placeholder="e.g. 123 Street, Hyderabad"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-text-dim uppercase tracking-tight ml-1">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    className="w-full px-4 py-2 border border-border-main bg-surface-panel focus:border-brand-blue outline-none transition-all rounded text-sm font-mono"
                    placeholder="17.385"
                    value={formData.latitude}
                    onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-text-dim uppercase tracking-tight ml-1">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    className="w-full px-4 py-2 border border-border-main bg-surface-panel focus:border-brand-blue outline-none transition-all rounded text-sm font-mono"
                    placeholder="78.487"
                    value={formData.longitude}
                    onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-brand-blue hover:bg-blue-600 text-white rounded text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-4 h-10"
              >
                {submitting ? <Loader2 className="animate-spin" size={16} /> : <Plus size={16} />}
                Add School record
              </button>
            </form>
          </div>

          <div className="mt-auto p-4 bg-surface-panel border border-border-main rounded">
            <p className="text-[10px] text-text-dim uppercase font-bold mb-3 tracking-widest tracking-loose">Architecture Context</p>
            <div className="space-y-2 font-mono text-[10px] text-text-secondary">
              <div className="flex justify-between items-center opacity-60">
                <span>DATABASE</span>
                <span className="text-brand-blue">MYSQL8.0</span>
              </div>
              <div className="flex justify-between items-center opacity-60">
                <span>STRATEGY</span>
                <span className="text-brand-blue">HAVERSINE</span>
              </div>
            </div>
          </div>
        </section>

        {/* Center/Right Section: School Grid */}
        <section className="lg:col-span-8 bg-surface-panel p-8 overflow-y-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-10 pb-6 border-b border-border-main">
            <div>
              <h2 className="text-xl font-light tracking-tight mb-1">Spatial Proximity Sort</h2>
              <p className="text-[11px] text-text-dim uppercase tracking-widest font-medium">Sorted by distance from user coordinates</p>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex bg-surface-sidebar border border-border-main rounded divide-x divide-border-main">
                <div className="px-3 py-1.5 flex flex-col items-start min-w-[70px]">
                  <span className="text-[9px] font-bold text-text-dim uppercase tracking-tighter mb-1">USER_LAT</span>
                  <span className="text-xs font-mono text-brand-blue">{userLocation.lat.toFixed(4)}</span>
                </div>
                <div className="px-3 py-1.5 flex flex-col items-start min-w-[70px]">
                  <span className="text-[9px] font-bold text-text-dim uppercase tracking-tighter mb-1">USER_LNG</span>
                  <span className="text-xs font-mono text-brand-blue">{userLocation.lng.toFixed(4)}</span>
                </div>
              </div>
              
              <button 
                onClick={handleUseCurrentLocation}
                className="p-2 bg-surface-sidebar border border-border-main hover:border-brand-blue hover:text-brand-blue transition-colors rounded"
                title="Refresh Location"
              >
                <Navigation size={18} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 text-text-dim">
              <Loader2 className="animate-spin mb-4 text-brand-blue" size={32} />
              <p className="font-mono text-[10px] tracking-widest uppercase">Fetching API Data...</p>
            </div>
          ) : schools.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-text-dim border border-dashed border-border-main rounded bg-surface-bg/50">
              <School size={40} className="mb-4 opacity-20" />
              <p className="text-xs font-bold uppercase tracking-widest">No entries detected</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AnimatePresence>
                {schools.map((school, index) => (
                  <motion.div
                    key={school.id}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.03 }}
                    className="p-5 bg-surface-sidebar border border-border-main hover:border-brand-blue transition-all group relative overflow-hidden"
                  >
                    {/* Interaction Indicator */}
                    <div className="absolute top-0 right-0 w-8 h-8 opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="absolute top-0 right-0 w-0 h-0 border-t-[32px] border-l-[32px] border-t-brand-blue/20 border-l-transparent"></div>
                    </div>

                    <div className="flex items-start justify-between mb-4">
                      <div className="w-8 h-8 bg-surface-panel border border-border-main rounded flex items-center justify-center text-brand-blue group-hover:bg-brand-blue group-hover:text-white transition-colors">
                        <School size={16} />
                      </div>
                      {school.distance !== undefined && (
                        <div className="text-right">
                          <span className="block text-[9px] font-bold text-brand-blue uppercase tracking-widest mb-1">Proximity</span>
                          <span className="text-xs font-mono bg-surface-panel px-2 py-1 border border-border-main rounded">
                            {school.distance} KM
                          </span>
                        </div>
                      )}
                    </div>
                    
                    <h3 className="font-semibold text-text-primary mb-1 group-hover:text-brand-blue transition-colors truncate pr-10">{school.name}</h3>
                    <p className="text-[11px] text-text-secondary flex items-start gap-2 mb-6 h-8 line-clamp-2">
                      <MapPin size={12} className="mt-0.5 shrink-0 text-text-dim" />
                      {school.address}
                    </p>
                    
                    <div className="flex items-center justify-between pt-4 border-t border-border-main/50">
                      <span className="text-[9px] font-mono text-text-dim">ID_REF: {school.id.toString().padStart(4, '0')}</span>
                      <div className="flex gap-2">
                        <div className="flex items-center gap-1 font-mono text-[9px] px-1.5 py-0.5 bg-surface-panel border border-border-main rounded text-text-secondary">
                          <span className="text-text-dim">LAT</span> {school.latitude.toFixed(2)}
                        </div>
                        <div className="flex items-center gap-1 font-mono text-[9px] px-1.5 py-0.5 bg-surface-panel border border-border-main rounded text-text-secondary">
                          <span className="text-text-dim">LNG</span> {school.longitude.toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>
      </main>

      {/* Footer Status Bar */}
      <footer className="h-10 bg-surface-sidebar border-t border-border-main flex items-center px-8 text-[10px] text-text-dim font-mono gap-10">
        <div className="flex items-center gap-2">
          <span className="text-brand-blue">Node.js</span> 20.x-runtime
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <span className="text-brand-blue">ORM</span> MySQL-Connection-Pool
        </div>
        <div className="hidden md:flex items-center gap-2">
          <span className="text-brand-blue">SECURITY</span> Helmet/CORS Active
        </div>
        <div className="ml-auto flex items-center gap-4">
          <span className="text-text-secondary uppercase tracking-widest">Architectural Pattern: MVC</span>
        </div>
      </footer>
    </div>
  );
}
