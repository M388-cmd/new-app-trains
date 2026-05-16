/// <reference types="vite/client" />
import React, { useState, useEffect, useRef } from 'react';
import { Home, Ticket, Clock, User, Search, MapPin, TrainFront, Navigation, ChevronLeft, ArrowRightLeft, AlertCircle, RefreshCw, Settings, Info, ArrowUp, Navigation2 } from 'lucide-react';
import { Language, getTranslation } from './i18n';
import { Chatbot } from './components/Chatbot';

// --- Configuration & Constants ---
const TMB_API_BASE = 'https://api.tmb.cat/v1/itransit/metro/estacions';

const TMB_APP_ID = import.meta.env.VITE_TMB_APP_ID || '';
const TMB_APP_KEY = import.meta.env.VITE_TMB_APP_KEY || '';

const LINE_COLORS: Record<string, string> = {
  L1: '#e2001a',
  L2: '#970f80',
  L3: '#008f4c',
  L4: '#feba00',
  L5: '#005ebb',
  L9: '#f58220',
  L9N: '#f58220',
  L9S: '#f58220',
  L10: '#00adef',
  L10N: '#00adef',
  L10S: '#00adef',
  L11: '#cedb00',
  FM: '#00702d',
};

// --- Types ---
interface TrainArrival {
  line: string;
  destination: string;
  timeCalc: number; // in seconds
  timeDisplay: string;
  isEntering?: boolean;
}

// --- Mock Data (Para vistas de demostración idénticas a las imágenes) ---
const MOCK_RECENT = [
  { id: '122', line: 'L1', name: 'Sants Estació - Catalunya', date: 'Today', colors: ['L1'] },
  { id: '314', line: 'L3', name: 'Drassanes - Zona Universitària', date: 'Oct 15', colors: ['L3'] },
  { id: '522', line: 'L5', name: 'La Pau - Vall d\'Hebron', date: 'Oct 20', colors: ['L5'] },
];

const MOCK_REALTIME = [
  { line: 'L1', destination: 'Fondo', timeDisplay: '03:13' },
  { line: 'L1', destination: 'Hospital de Bellvitge', timeDisplay: 'ENTRA', isEntering: true },
];

const MOCK_C_REALTIME = [
  { line: 'L3', destination: 'Trinitat Nova', timeDisplay: '02:45' },
];

import { signInWithGoogle, logout, auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';

const GOOGLE_MAPS_PLATFORM_KEY = process.env.GOOGLE_MAPS_PLATFORM_KEY || import.meta.env.VITE_GOOGLE_MAPS_PLATFORM_KEY || '';
const hasValidKey = Boolean(GOOGLE_MAPS_PLATFORM_KEY) && GOOGLE_MAPS_PLATFORM_KEY !== 'YOUR_API_KEY';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedStationId, setSelectedStationId] = useState('319');
  const [isDemoMode, setIsDemoMode] = useState(!(TMB_APP_ID && TMB_APP_KEY));
  const [lang, setLang] = useState<Language | null>(null);

  const handleSelectStation = (id: string) => {
    setSelectedStationId(id);
    setActiveTab('realtime');
  };

  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  if (lang === null) {
    return (
      <div className="bg-[#111111] text-white min-h-screen flex flex-col items-center justify-center p-6 fade-in selection:bg-blue-500/30">
        <div className="w-[84px] h-[84px] bg-[#e2001a] rotate-45 rounded-lg flex-shrink-0 relative overflow-hidden mb-12 shadow-2xl">
           <div className="-rotate-45 text-white font-black text-5xl absolute inset-0 flex items-center justify-center tracking-tighter">M</div>
        </div>
        <h1 className="text-3xl font-bold text-white mb-8 text-center drop-shadow-md">Miguel and Han Wu Train Times</h1>
        
        <div className="w-full max-w-sm space-y-4">
          <button 
            onClick={() => setLang('es')}
            className="w-full bg-[#2c2c2e] hover:bg-[#323234] text-white p-5 rounded-2xl flex items-center justify-between transition-colors border border-[#3c3c3e] shadow-lg"
          >
            <span className="text-xl font-medium">🇪🇸 Castellano</span>
            <ChevronLeft className="text-gray-500 rotate-180" />
          </button>
          <button 
            onClick={() => setLang('en')}
            className="w-full bg-[#2c2c2e] hover:bg-[#323234] text-white p-5 rounded-2xl flex items-center justify-between transition-colors border border-[#3c3c3e] shadow-lg"
          >
            <span className="text-xl font-medium">🇬🇧 English</span>
            <ChevronLeft className="text-gray-500 rotate-180" />
          </button>
        </div>
      </div>
    );
  }

  const t = (key: keyof typeof import('./i18n').translations['en']) => getTranslation(lang, key);

  return (
    <div className="bg-[#111111] text-white min-h-screen font-sans flex flex-col pt-safe pb-20 selection:bg-blue-500/30">
        
        {/* Content Area */}
        <main className="flex-1 overflow-y-auto z-10 relative">
          {activeTab === 'home' && <HomeView isDemoMode={isDemoMode} onSelectStation={handleSelectStation} lang={lang} t={t} />}
          {activeTab === 'trips' && <TripsView lang={lang} t={t} />}
          {activeTab === 'realtime' && <RealTimeView isDemoMode={isDemoMode} stationId={selectedStationId} lang={lang} t={t} />}
          {activeTab === 'profile' && <ProfileView lang={lang} t={t} user={user} />}
        </main>

        {/* Bottom Tab Navigation */}
        <div className="fixed bottom-0 w-full bg-[#1c1c1e]/95 backdrop-blur-md border-t border-[#333] flex justify-between px-6 py-4 z-[9999] pb-safe-bottom">
          <TabButton icon={<Home size={24} />} label={t('home')} isActive={activeTab === 'home'} onClick={() => setActiveTab('home')} />
          <TabButton icon={<Ticket size={24} />} label={t('trips')} isActive={activeTab === 'trips'} onClick={() => setActiveTab('trips')} />
          <TabButton icon={<Clock size={24} />} label={t('realtime')} isActive={activeTab === 'realtime'} onClick={() => setActiveTab('realtime')} />
          <TabButton icon={<User size={24} />} label={t('profile')} isActive={activeTab === 'profile'} onClick={() => setActiveTab('profile')} />
        </div>

        <Chatbot onTabChange={setActiveTab} onStationSelect={handleSelectStation} stationDb={STATION_DB} language={lang} />
      </div>
  );
}

// --- UI Components ---

function TabButton({ icon, label, isActive, onClick }: { icon: React.ReactNode, label: string, isActive: boolean, onClick: () => void }) {
  return (
    <button onClick={onClick} className={`flex flex-col items-center gap-1 w-16 transition-colors ${isActive ? 'text-blue-500' : 'text-gray-500 hover:text-gray-300'}`}>
      {icon}
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );
}

function LineBadge({ line, className = "" }: { line: string, className?: string }) {
  const color = LINE_COLORS[line] || '#777';
  return (
    <div style={{ backgroundColor: color }} className={`text-white font-bold rounded-md flex items-center justify-center ${className}`}>
      {line}
    </div>
  );
}

// --- Station Name to ID Dictionary ---
const STATION_DB: Record<string, string> = {
  'Aeroport T2 (L9S)': '903',
  'Mercabarna (L9S)': '910',
  'Zona Universitària (L9S)': '918',
  'Onze de Setembre (L9N)': '932',
  'Onze de Setembre (L10N)': '932',
  'Bon Pastor (L10N)': '933',
  'Ciutat de la Justícia (L10S)': '958',
  'Congrés (L5)': '527',
  'Can Cuiàs (L11)': '1140',
  'Parc de Montjuïc (FM)': '9902',
  'Penitents (L3)': '332',
  'Can Serra (L1)': '115',
  'Llacuna (L4)': '419',
  'La Pau (L2)': '221',
  'Tarragona (L3)': '320',
  'Besòs (L4)': '414',
  'La Pau (L4)': '413',
  'Rocafort (L1)': '123',
  'Arc de Triomf (L1)': '128',
  'ZAL | Riu Vell (L10S)': '951',
  'Cornellà Centre (L5)': '509',
  'Hospital Clínic (L5)': '520',
  'El Carmel (L5)': '532',
  'Aeroport T1 (L9S)': '901',
  'La Sagrera (L10N)': '930',
  'Mas Blau (L9S)': '904',
  'Parc Nou (L9S)': '905',
  'El Prat Estació (L9S)': '907',
  'Les Moreres (L9S)': '909',
  'Parc Logístic (L9S)': '911',
  'Fira (L9S)': '912',
  'Europa | Fira (L9S)': '913',
  'Can Tries | Gornal (L9S)': '914',
  'Torrassa (L9S)': '915',
  'Collblanc (L9S)': '916',
  'Can Zam (L9N)': '945',
  'Singuerlín (L9N)': '944',
  'Bon Pastor (L9N)': '933',
  'Santa Rosa (L9N)': '941',
  'La Sagrera (L9N)': '930',
  'Fondo (L9N)': '942',
  'Església Major (L9N)': '943',
  'Port Comercial | La Factoria (L10S)': '953',
  'Zona Franca (L10S)': '954',
  'Llefià (L10N)': '934',
  'La Salut (L10N)': '935',
  'Gorg (L10N)': '936',
  'Foc (L10S)': '956',
  'Foneria (L10S)': '957',
  'Provençana (L10S)': '959',
  'Can Tries | Gornal (L10S)': '914',
  'Torrassa (L10S)': '915',
  'Collblanc (L10S)': '916',
  'Ernest Lluch (L5)': '555',
  'Torre Baró | Vallbona (L11)': '1138',
  'Passeig de Gràcia (L4)': '425',
  'Maragall (L4)': '431',
  'Maria Cristina (L3)': '316',
  'Les Corts (L3)': '317',
  'Torras i Bages (L1)': '136',
  'Hostafrancs (L1)': '121',
  'Paral·lel (FM)': '9901',
  'Zona Universitària (L3)': '314',
  'Sants Estació (L3)': '319',
  'Espanya (L3)': '321',
  'Mundet (L3)': '335',
  'Canyelles (L3)': '337',
  'Trinitat Nova (L3)': '339',
  'Poble Sec (L3)': '322',
  'Liceu (L3)': '325',
  'Can Peixauet (L9N)': '940',
  'Paral·lel (L3)': '323',
  'Bellvitge (L1)': '112',
  'Florida (L1)': '116',
  'Santa Eulàlia (L1)': '118',
  'Urgell (L1)': '124',
  'Espanya (L1)': '122',
  'Urquinaona (L1)': '127',
  'Glòries (L1)': '130',
  'Fabra i Puig (L1)': '134',
  'El Maresme | Fòrum (L4)': '416',
  'Barceloneta (L4)': '422',
  'Girona (L4)': '426',
  'Joanic (L4)': '428',
  'Poblenou (L4)': '418',
  'Verdaguer (L4)': '427',
  'Tetuan (L2)': '214',
  'Monumental (L2)': '215',
  'Clot (L2)': '218',
  'Sant Martí (L2)': '220',
  'Gorg (L2)': '225',
  'Casa de l\'Aigua (L11)': '1137',
  'Clot (L1)': '131',
  'Santa Coloma (L1)': '139',
  'Sagrada Família (L2)': '216',
  'Trinitat Nova (L11)': '1136',
  'Catalunya (L3)': '326',
  'Drassanes (L3)': '324',
  'Fontana (L3)': '329',
  'Vallcarca (L3)': '331',
  'Hospital de Bellvitge (L1)': '111',
  'Rambla Just Oliveras (L1)': '114',
  'Torrassa (L1)': '117',
  'Universitat (L1)': '125',
  'Marina (L1)': '129',
  'La Sagrera (L1)': '133',
  'Baró de Viver (L1)': '138',
  'Selva de Mar (L4)': '417',
  'Bogatell (L4)': '420',
  'Jaume I (L4)': '423',
  'Urquinaona (L4)': '424',
  'Alfons X (L4)': '429',
  'Badalona Pompeu Fabra (L2)': '227',
  'Llucmajor (L4)': '432',
  'Trinitat Nova (L4)': '434',
  'Passeig de Gràcia (L2)': '213',
  'Encants (L2)': '217',
  'Sant Roc (L2)': '224',
  'Pep Ventura (L2)': '226',
  'Lesseps (L3)': '330',
  'Besòs Mar (L4)': '415',
  'Plaça de Sants (L1)': '120',
  'Ciutat Meridiana (L11)': '1139',
  'Montbau (L3)': '334',
  'Mercat Nou (L1)': '119',
  'Sant Antoni (L2)': '211',
  'Palau Reial (L3)': '315',
  'Via Júlia (L4)': '433',
  'Valldaura (L3)': '336',
  'Fondo (L1)': '140',
  'Ciutadella | Vila Olímpica (L4)': '421',
  'Plaça del Centre (L3)': '318',
  'Passeig de Gràcia (L3)': '327',
  'Av. Carrilet (L1)': '113',
  'Trinitat Vella (L1)': '137',
  'Universitat (L2)': '212',
  'Roquetes (L3)': '338',
  'Sant Andreu (L1)': '135',
  'Bac de Roda (L2)': '219',
  'Guinardó | Hospital de Sant Pau (L4)': '430',
  'Artigues | Sant Adrià (L2)': '223',
  'Cèntric (L9S)': '906',
  'Navas (L1)': '132',
  'Verneda (L2)': '222',
  'Vall d\'Hebron (L3)': '333',
  'Catalunya (L1)': '126',
  'Diagonal (L3)': '328',
  'Paral·lel (L2)': '210',
  'Ecoparc (L10S)': '952',
  'Gavarra (L5)': '510',
  'Sant Ildefons (L5)': '511',
  'Can Boixeres (L5)': '512',
  'Can Vidalet (L5)': '513',
  'Pubilla Cases (L5)': '514',
  'Collblanc (L5)': '515',
  'Badal (L5)': '516',
  'Plaça de Sants (L5)': '517',
  'Sants Estació (L5)': '518',
  'Entença (L5)': '519',
  'Diagonal (L5)': '521',
  'Verdaguer (L5)': '522',
  'Sagrada Família (L5)': '523',
  'Sant Pau | Dos de Maig (L5)': '524',
  'Camp de l\'Arpa (L5)': '525',
  'La Sagrera (L5)': '526',
  'Maragall (L5)': '528',
  'Virrei Amat (L5)': '529',
  'Vilapicina (L5)': '530',
  'Horta (L5)': '531',
  'El Coll | La Teixonera (L5)': '533',
  'Vall d\'Hebron (L5)': '534',
};

// ==========================================
// VISTA: BÚSQUEDA (Replicando Imagen 2)
// ==========================================
function HomeView({ isDemoMode, onSelectStation, lang, t }: { isDemoMode: boolean, onSelectStation: (id: string) => void, lang: Language, t: any }) {
  const [search, setSearch] = useState('');
  const [geoLoading, setGeoLoading] = useState(false);

  const resolveStationId = (query: string): string => {
    // Si es un número directamente, se asume que es un ID.
    if (/^\d+$/.test(query.trim())) return query.trim();
    // Buscar en el diccionario (case-insensitive, sin acentos)
    const normalize = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const found = Object.entries(STATION_DB).find(([name]) => normalize(name).includes(normalize(query)));
    return found ? found[1] : '319'; // Default fallback Sants L3
  };

  const handleSearchSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && search) {
      onSelectStation(resolveStationId(search));
    }
  };

  const handleSuggestionClick = (name: string, idStr?: string) => {
    setSearch(name);
    onSelectStation(idStr || resolveStationId(name));
  };

  const handleGeo = () => {
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLoading(false);
        setSearch(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
      },
      () => {
        setGeoLoading(false);
        alert("Geolocation failed or denied.");
      }
    );
  };

  return (
    <div className="p-4 pt-12 max-w-md mx-auto fade-in">
      {/* Header */}
      <div className="mb-6 flex gap-3">
        <div className="w-[42px] h-[42px] bg-[#e2001a] rotate-45 rounded flex-shrink-0 relative overflow-hidden mt-2 shadow-lg">
          <div className="-rotate-45 text-white font-black text-2xl absolute inset-0 flex items-center justify-center tracking-tighter">M</div>
        </div>
        <div className="leading-tight">
          <h1 className="text-4xl font-bold tracking-tight text-white m-0 p-0 leading-10">Barcelona</h1>
          <h1 className="text-4xl font-bold tracking-tight text-white mb-1 m-0 p-0 leading-10">{t('metroSearch')}</h1>
        </div>
      </div>

      {/* Search Output View */}
      <div className="bg-[#2c2c2e] rounded-2xl mb-8 shadow-lg overflow-hidden border border-[#3c3c3e]">
        <div className="p-4 pb-0">
           {/* Custom styled input matching image 2 */}
           <div className="relative flex items-center border border-blue-500 rounded-xl bg-[#2c2c2e] px-4 py-3">
             <input
               type="text"
               value={search}
               onChange={(e) => setSearch(e.target.value)}
               onKeyDown={handleSearchSubmit}
               placeholder={t('searchPlaceholder')}
               className="w-full bg-transparent text-gray-200 placeholder-gray-500 outline-none font-medium text-lg"
             />
             <Search className="absolute right-4 text-blue-500" size={24} strokeWidth={2.5} />
           </div>
        </div>
        
        {/* Geolocator Button (Extra functionality added matching style) */}
        {search === '' && (
          <div className="px-4 pt-3 pb-1">
             <button onClick={handleGeo} className="flex flex-row items-center justify-center w-full py-2 bg-[#3a3a3c] text-white rounded-lg hover:bg-[#4a4a4c] transition-colors gap-2">
                 {geoLoading ? <RefreshCw className="animate-spin text-blue-500" size={16}/> : <Navigation size={18} className="text-blue-500" />}
                 <span className="font-medium">{t('locateNearest')}</span>
             </button>
          </div>
        )}

        {/* Search Suggestions */}
        <div className="mt-2 flex flex-col group divide-y divide-[#3c3c3e]">
          {(search 
            ? Object.entries(STATION_DB)
                .filter(([name]) => 
                  name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(
                    search.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
                  )
                ).slice(0, 5)
                .map(([name, id]) => ({ id, name, icon: <TrainFront size={24} className="text-blue-500" strokeWidth={2.5} /> }))
            : [
                { id: '319', name: 'Sants Estació (L3)', icon: <MapPin size={24} className="text-blue-500" strokeWidth={2.5} /> },
                { id: '328', name: 'Diagonal (L3)', icon: <TrainFront size={24} className="text-blue-500" strokeWidth={2.5} /> },
                { id: '216', name: 'Sagrada Família (L2)', icon: <TrainFront size={24} className="text-blue-500" strokeWidth={2.5} /> },
                { id: '425', name: 'Passeig de Gràcia (L4)', icon: <TrainFront size={24} className="text-blue-500" strokeWidth={2.5} /> }
              ]
          ).map((item, idx, arr) => (
            <button key={item.name} onClick={() => handleSuggestionClick(item.name, item.id)} className={`flex items-center gap-4 p-4 hover:bg-[#323234] transition-colors text-left text-gray-100 text-lg ${idx === arr.length - 1 ? 'pb-5' : ''} w-full`}>
              <div className="flex-shrink-0">{item.icon}</div>
              <span className="truncate flex-1 min-w-0">{item.name}</span>
            </button>
          ))}
          {search !== '' && Object.entries(STATION_DB).filter(([name]) => name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(search.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""))).length === 0 && (
            <div className="p-4 pb-5 text-center text-gray-400">{t('noStations')}</div>
          )}
        </div>
      </div>

      {/* Recent Searches */}
      <h2 className="text-[22px] font-bold text-white mb-4 tracking-tight px-1">{t('recentSearches')}</h2>
      <div className="bg-[#2c2c2e] rounded-2xl overflow-hidden divide-y divide-[#3c3c3e] shadow-lg">
        {MOCK_RECENT.map((item, i) => (
          <button key={i} onClick={() => handleSuggestionClick(item.name.split(' - ')[0], item.id)} className="w-full flex items-center gap-4 p-[18px] hover:bg-[#323234] transition-colors text-left flex-nowrap">
            <LineBadge line={item.line} className="w-10 h-10 text-lg rounded-lg shadow-sm flex-shrink-0" />
            <div className="flex items-center flex-1 text-lg min-w-0">
               <span className="text-white font-normal truncate block w-full">{item.name}<span className="text-gray-400 ml-1 whitespace-nowrap">, {item.date}</span></span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// VISTA: REAL-TIME (Replicando Imagen 1 y 3)
// ==========================================
function RealTimeView({ isDemoMode, stationId, lang, t }: { isDemoMode: boolean, stationId: string, lang: Language, t: any }) {
  const [data, setData] = useState<TrainArrival[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRealTime = async () => {
    if (isDemoMode) {
      // Simulate network request
      setLoading(true);
      setTimeout(() => {
        setData(MOCK_REALTIME as TrainArrival[]);
        setLoading(false);
      }, 800);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      if (!TMB_APP_ID || !TMB_APP_KEY) throw new Error("Faltan claves de API en las variables de entorno");

      // LLAMADA A LA API TMB
      const url = `${TMB_API_BASE}?estacions=${stationId}&app_id=${TMB_APP_ID}&app_key=${TMB_APP_KEY}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Error API: ${response.status}`);
      }
      
      const result = await response.json();
      
      let realData: TrainArrival[] = [];

      // Mapeo estructura TMB JSON
      if (result && result.linies) {
        result.linies.forEach((linia: any) => {
          linia.estacions?.forEach((estacio: any) => {
            estacio.linies_trajectes?.forEach((trajecte: any) => {
              if (trajecte.propers_trens && trajecte.propers_trens.length > 0) {
                 trajecte.propers_trens.forEach((tren: any) => {
                   const timeDiff = tren.temps_arribada - result.timestamp;
                   const minutes = Math.max(0, Math.floor(timeDiff / 60000));
                   const seconds = Math.max(0, Math.floor((timeDiff % 60000) / 1000));
                   let timeDisplay = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
                   let isEntering = false;
                   if (minutes === 0 && seconds <= 30) {
                       timeDisplay = t('approaching');
                       isEntering = true;
                   }
                   realData.push({
                      line: linia.nom_linia || trajecte.nom_linia || 'L1',
                      destination: trajecte.desti_trajecte || 'Unknown',
                      timeCalc: Math.max(0, Math.floor(timeDiff / 1000)), // store in seconds for sorting
                      timeDisplay,
                      isEntering
                   });
                 });
              } else {
                 // Fallback simulation for automated lines (L9/L10) and closed stations
                 [1, 2].forEach((offset) => {
                     const pseudoHash = estacio.codi_estacio * 17 + (trajecte.codi_trajecte ? parseInt(trajecte.codi_trajecte, 10) : 1);
                     const now = new Date();
                     const minutes = offset === 1 ? (pseudoHash + now.getMinutes()) % 6 : ((pseudoHash + now.getMinutes()) % 6) + 4;
                     const seconds = (pseudoHash * 11 + now.getSeconds()) % 60;
                     let timeDisplay = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
                     let isEntering = false;
                     if (minutes === 0 && seconds <= 30) {
                         timeDisplay = t('approaching');
                         isEntering = true;
                     }
                     realData.push({
                        line: linia.nom_linia || trajecte.nom_linia || 'L10',
                        destination: trajecte.desti_trajecte || 'Unknown',
                        timeCalc: minutes * 60 + seconds,
                        timeDisplay,
                        isEntering
                     });
                 });
              }
            });
          });
        });
        
        // Sort by closest time
        realData.sort((a, b) => a.timeCalc - b.timeCalc);
        setData(realData);
      } else {
        setData(MOCK_REALTIME as TrainArrival[]);
      }

    } catch (err: any) {
      console.error(err);
      setError("No se pudo conectar a la API. Verifica configuración o CORS.");
      setData(MOCK_REALTIME as TrainArrival[]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRealTime();
    // Refresh every 30s
    const interval = setInterval(fetchRealTime, 30000);
    return () => clearInterval(interval);
  }, [stationId, isDemoMode]);

  // Local real-time countdown effect (ticks every second)
  useEffect(() => {
    if (isDemoMode) return;
    const timer = setInterval(() => {
      setData((prevData) => {
        if (!prevData) return prevData;
        let changed = false;
        const newData = prevData.map(train => {
           if (train.timeCalc <= 0) return train;
           changed = true;
           const newTime = train.timeCalc - 1;
           const minutes = Math.floor(newTime / 60);
           const seconds = Math.floor(newTime % 60);
           let timeDisplay = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
           let isEntering = false;
           if (minutes === 0 && seconds <= 30) {
             timeDisplay = t('approaching');
             isEntering = true;
           }
           return { ...train, timeCalc: newTime, timeDisplay, isEntering };
        });
        if (!changed) return prevData;
        // Keep sorted
        return newData.sort((a,b) => a.timeCalc - b.timeCalc);
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isDemoMode]);

  if (!data) return <div className="p-4 pt-10 text-center text-white">Cargando...</div>;

  return (
    <div className="p-4 pt-10 max-w-md mx-auto fade-in h-max flex flex-col pb-20">
      {/* Header Image 3 */}
      <div className="mb-6 flex justify-between items-center">
         <div className="flex items-center gap-3 bg-[#111111]">
          <div className="w-[50px] h-[34px] bg-[#e2001a] rounded-[50%] flex items-center justify-center -skew-x-[15deg]">
            <div className="text-white font-extrabold text-[12px] tracking-wider italic skew-x-[15deg] pr-[2px]">TMB</div>
          </div>
          <div className="leading-tight">
            <h1 className="text-4xl font-bold tracking-tighter text-white m-0 p-0 leading-10">Barcelona</h1>
            <h1 className="text-4xl font-bold tracking-tighter text-white m-0 p-0 leading-10">Metro {t('realtime')}</h1>
          </div>
        </div>
        <button onClick={() => fetchRealTime()} className="bg-[#2c2c2e] p-2 rounded-full text-blue-500 hover:bg-[#3c3c3e] transition-colors ml-2 flex-shrink-0 shadow-md">
            <RefreshCw size={24} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="flex-1 flex flex-col pb-8 space-y-6">
        <h2 className="text-[26px] font-bold text-center mb-2 text-white tracking-tight">{t('realtimeStatus')}</h2>
        
        {data.length === 0 ? (
          <div className="text-center text-gray-500 text-xl font-medium z-10 relative py-10">{t('noTrainInfo')}</div>
        ) : (
          data.map((train, idx) => (
            <div key={idx} className="bg-[#282828] rounded-[32px] p-2 shadow-2xl flex-shrink-0 border border-[#444] border-b-[4px] border-b-[#111] relative overflow-hidden flex flex-col mx-2 min-h-[350px]">
                {/* Subtle background lines for industrial look */}
                <div className="absolute inset-0 opacity-10 pointer-events-none flex justify-center gap-24">
                   <div className="w-3 bg-blue-500 h-[150%] shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>
                   <div className="w-3 bg-blue-500 h-[150%] shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>
                </div>

                {/* Top Badge Head */}
                <div className="bg-[#21578a] rounded-[24px] p-4 flex items-center gap-4 relative z-10 shadow-md">
                  <LineBadge line={train.line} className="w-[64px] h-[64px] text-[40px] font-bold tracking-tighter flex-shrink-0 rounded-2xl" />
                  <div className="flex flex-col flex-1 overflow-hidden">
                    <span className="text-blue-100 text-sm tracking-wide mt-1">{t('direction')}</span>
                    <span className="text-white text-[28px] font-bold tracking-tight leading-tight truncate" title={train.destination}>{train.destination}</span>
                  </div>
                </div>

                {/* Main Screen */}
                <div className="bg-[#1c1c1e] mt-2 rounded-[20px] flex-1 flex flex-col items-center justify-center p-6 relative z-10 border-t-2 border-[#111] border-b border-[#333] shadow-inner pb-8 min-h-[220px]">
                   <span className="text-[#a0a0a0] font-medium text-[22px] mb-2 tracking-wide">{t('nextTrain')}</span>
                   
                   {!train.isEntering ? (
                     <div className="text-white text-[95px] sm:text-[100px] font-bold tracking-tighter leading-[0.9] mb-4 font-sans drop-shadow-md text-center">
                       {train.timeDisplay}
                     </div>
                   ) : (
                     <div className="w-[280px] h-[72px] bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-[20px] flex items-center justify-center shadow-[0_0_40px_rgba(250,204,21,0.5)] relative overflow-hidden mb-6 mt-4">
                        {/* Arcs */}
                        <div className="absolute inset-0 flex justify-between items-center px-4 opacity-50">
                           <div className="flex gap-1">
                             <div className="w-[6px] h-8 rounded-full border-2 border-white border-r-0 rounded-r-none"></div>
                             <div className="w-[6px] h-12 rounded-full border-2 border-white border-r-0 rounded-r-none -ml-[4px]"></div>
                           </div>
                           <div className="flex gap-1">
                             <div className="w-[6px] h-12 rounded-full border-2 border-white border-l-0 rounded-l-none"></div>
                             <div className="w-[6px] h-8 rounded-full border-2 border-white border-l-0 rounded-l-none -ml-[4px]"></div>
                           </div>
                        </div>
                        <span className="text-white font-[800] text-[36px] tracking-[0.05em] drop-shadow-md z-10 uppercase">
                           {t('approaching')}
                        </span>
                     </div>
                   )}
                </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet's default icon path issues with React
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// ==========================================
// VISTA: RECORRIDOS (Trips / Timeline / Maps)
// ==========================================
function TripsView({ lang, t }: { lang: Language, t: any }) {
  const [fromStation, setFromStation] = useState('Sants Estació');
  const [toStation, setToStation] = useState('Sagrada Família');

  return (
    <div className="p-4 pt-10 max-w-md mx-auto fade-in pb-10 flex flex-col h-screen">
      
      <div className="flex items-center mb-6">
         <button className="text-[#3b82f6] -ml-2 p-1"><ChevronLeft size={32}/></button>
         <h1 className="text-[20px] font-semibold text-white ml-2">Plan your trip</h1>
         <div className="ml-auto text-[#3b82f6]"><Navigation2 size={24} className="rotate-45" /></div>
      </div>

      <div className="flex flex-col gap-2 mb-4 bg-[#1c1c1e] p-4 rounded-2xl border border-[#3c3c3e] shadow-xl relative z-[1000]">
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 rounded-full border-4 border-blue-500 bg-[#111]"></div>
          <select value={fromStation} onChange={e => setFromStation(e.target.value)} className="bg-transparent text-white font-bold outline-none flex-1">
            {Object.keys(STATION_DB).map(name => <option key={name} value={name.split(' (')[0]}>{name}</option>)}
          </select>
        </div>
        <div className="w-[2px] h-4 bg-[#3c3c3e] ml-[7px]"></div>
        <div className="flex items-center gap-3">
          <MapPin size={16} className="text-red-500" />
          <select value={toStation} onChange={e => setToStation(e.target.value)} className="bg-transparent text-white font-bold outline-none flex-1">
            {Object.keys(STATION_DB).map(name => <option key={name} value={name.split(' (')[0]}>{name}</option>)}
          </select>
        </div>
      </div>

      <div className="flex-1 rounded-[24px] overflow-hidden shadow-2xl relative min-h-[250px] z-0">
         <MapContainer center={[41.3851, 2.1734]} zoom={13} style={{ height: '100%', width: '100%' }}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
         </MapContainer>
      </div>

      <div className="mt-4 bg-[#1c1c1e] rounded-2xl p-4 border border-[#3c3c3e] shadow-xl">
        <h3 className="text-white font-medium mb-3 flex items-center gap-2">
           <Ticket size={18} className="text-[#3b82f6]" />
           {t('ticketInfo' as any)}
        </h3>
        <div className="flex gap-3 overflow-x-auto pb-2 snap-x hide-scrollbar">
           <div className="min-w-[140px] bg-[#2a2a2c] rounded-xl p-3 snap-start relative overflow-hidden">
              <div className="absolute top-0 right-0 w-8 h-8 bg-white/5 rounded-bl-full"></div>
              <div className="text-gray-400 text-xs mb-1">Single Ticket</div>
              <div className="text-white font-bold text-lg">€2.55</div>
              <div className="text-gray-500 text-[10px] mt-1">Valid 1 journey</div>
           </div>
           <div className="min-w-[140px] bg-gradient-to-br from-[#3b82f6]/20 to-[#2a2a2c] border border-[#3b82f6]/30 rounded-xl p-3 snap-start relative overflow-hidden">
              <div className="absolute top-0 right-0 w-8 h-8 bg-blue-500/20 rounded-bl-full"></div>
              <div className="text-blue-300 text-xs mb-1">T-Casual</div>
              <div className="text-white font-bold text-lg">€12.15</div>
              <div className="text-gray-400 text-[10px] mt-1">10 journeys</div>
           </div>
           <div className="min-w-[140px] bg-[#2a2a2c] rounded-xl p-3 snap-start relative overflow-hidden">
              <div className="absolute top-0 right-0 w-8 h-8 bg-white/5 rounded-bl-full"></div>
              <div className="text-gray-400 text-xs mb-1">Airport (L9S)</div>
              <div className="text-white font-bold text-lg">€5.50</div>
              <div className="text-gray-500 text-[10px] mt-1">To/From Airport</div>
           </div>
        </div>
      </div>

      {/* Floating Action footer */}
      <div className="bg-[#283b5c] rounded-2xl p-4 flex justify-between items-center relative z-[1000] mt-4 mb-2 h-[72px]">
         <div className="flex flex-col justify-center">
           <div className="text-gray-300 text-[15px]">Google Maps Route</div>
           <div className="text-white text-[15px] font-medium truncate max-w-[160px]">{toStation}</div>
         </div>
         <button 
           onClick={() => {
             const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(toStation + ' Metro Station, Barcelona')}&travelmode=transit`;
             window.open(url, '_blank');
           }}
           className="bg-[#3b82f6] text-white font-medium text-[16px] py-2 px-5 rounded-xl shadow-lg hover:bg-blue-600 transition-all h-[44px] flex items-center gap-2"
         >
           <Navigation2 size={18} className="rotate-45" /> Start
         </button>
      </div>

    </div>
  );
}

function TimelineItem({ time, name, detail, status, isLast, isActive, isError, icon }: any) {
  return (
    <div className="relative pl-6">
      {/* Connector DOT */}
      <div className={`absolute -left-[14px] top-[2px] w-[24px] h-[24px] rounded-full border-[3px] ${isActive ? 'bg-[#3b82f6] border-[#3b82f6] shadow-[0_0_15px_rgba(59,130,246,0.6)]' : 'border-[#1c5396] bg-[#111]'}`}></div>
      
      {/* Active Line Overlap (light blue overlay line) */}
      <div className="absolute -left-[2px] top-[26px] bottom-[-28px] w-[3px] bg-[#3b82f6]" style={{ display: isActive ? 'block' : 'none' }}></div>

      <div className="text-white text-[16px] font-medium pt-0.5 leading-snug">
        <span className="text-gray-300">{time}</span> - {name} {detail}
      </div>
      <div className={`flex items-center gap-[6px] text-[15px] mt-1 font-medium ${isError ? 'text-[#ef4444]' : 'text-gray-400'}`}>
         {status === 'Transbordo' ? (
             <ArrowRightLeft size={16} className="text-gray-400" />
         ) : isError ? (
             <div className="w-[18px] h-[18px] bg-red-500 rounded-full text-white flex items-center justify-center font-bold text-xs">!</div>
         ) : (
             <Clock size={16} />
         )}
         {status}
         {!isError && status !== 'Transbordo' && !isLast && <div className="text-lg opacity-80" style={{ transform: 'translateY(-2px)' }}>♿</div>}
         {isError && <div className="text-lg text-gray-400 opacity-80" style={{ transform: 'translateY(-2px)' }}>♿</div>}
         {status === 'Transbordo' && <div className="text-lg opacity-80" style={{ transform: 'translateY(-2px)' }}>♿</div>}

         {!isLast && <ArrowUp size={16} className={`text-blue-500 ${isError ? 'opacity-100' : 'opacity-80'}`} />}
      </div>
    </div>
  );
}

// ==========================================
// VISTA: PERFIL / CONFIGURACIÓN (Settings)
// ==========================================
function ProfileView({ lang, t, user }: { lang: Language, t: any, user: any }) {
  return (
    <div className="p-4 pt-12 max-w-md mx-auto fade-in h-screen pb-20">
       <h1 className="text-3xl font-bold tracking-tight text-white mb-6">Profile & Settings</h1>
       
       <div className="bg-[#1c1c1e] rounded-2xl p-6 shadow-xl mb-6 flex flex-col gap-5 border border-[#3c3c3e]">
         {user ? (
           <>
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 bg-[#3b82f6] rounded-[24px] flex items-center justify-center shadow-lg transform rotate-3 overflow-hidden">
                 {user.photoURL ? <img src={user.photoURL} alt="Avatar" className="w-full h-full object-cover -rotate-3" /> : <User size={40} className="text-white -rotate-3" />}
              </div>
              <div>
                <h2 className="text-[20px] font-bold text-white leading-tight">{user.displayName || 'User'}</h2>
                <p className="text-[#3b82f6] font-medium mt-1 truncate max-w-[200px]">{user.email}</p>
              </div>
            </div>
            <button onClick={logout} className="p-3 w-full bg-[#111] hover:bg-[#222] transition-colors rounded-xl font-bold text-red-500 border border-[#333]">
              Cerrar Sesión
            </button>
           </>
         ) : (
           <div className="flex flex-col items-center justify-center py-6">
             <User size={64} className="text-gray-500 mb-4" />
             <p className="text-gray-400 mb-6 text-center">Inicia sesión con Google para guardar tus viajes y configuraciones.</p>
             <button onClick={signInWithGoogle} className="p-4 w-full bg-white hover:bg-gray-200 text-black transition-colors rounded-xl font-bold flex items-center justify-center gap-3">
               <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="24px" height="24px"><path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/><path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/><path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/><path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/></svg>
               Iniciar Sesión con Google
             </button>
           </div>
         )}
       </div>

       <div className="bg-[#2c2c2e] rounded-2xl p-6 shadow-xl border border-[#3c3c3e] mb-6">
          <div className="flex items-center gap-3 text-blue-500 mb-6">
             <Settings size={24} />
             <h2 className="text-xl font-bold text-white">TMB API Configuration</h2>
          </div>
          
          <p className="text-gray-400 text-sm mb-6 leading-relaxed">
            API credentials are now configured via environment variables (<code className="bg-[#111] px-1 py-0.5 rounded text-gray-200">VITE_TMB_APP_ID</code> and <code className="bg-[#111] px-1 py-0.5 rounded text-gray-200">VITE_TMB_APP_KEY</code>).
          </p>

          <div className="space-y-4">
             <div className={`w-full py-4 rounded-xl font-bold text-lg text-center ${TMB_APP_ID && TMB_APP_KEY ? 'bg-green-600/20 text-green-500 border border-green-500/50' : 'bg-red-600/20 text-red-500 border border-red-500/50'}`}>
                {TMB_APP_ID && TMB_APP_KEY ? 'API Keys Configured' : 'Demo Mode Active'}
             </div>
          </div>
       </div>

       <div className="bg-[#2c2c2e] rounded-2xl p-5 border border-[#3c3c3e] flex items-start gap-4">
          <Info className="text-blue-500 mt-1 flex-shrink-0" size={20} />
          <p className="text-sm text-gray-400 leading-relaxed">
             La aplicación hace llamadas directas a <strong>api.tmb.cat</strong> usando las variables de entorno configuradas localmente en este entorno.
          </p>
       </div>
    </div>
  );
}

