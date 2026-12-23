// Platformconfiguratie. De site draait live op Supabase.
//
// Modus B  'supabase'  Live. Alle klassen, leerlingen, voortgang en de pauzeknop lopen via de database.
// Modus A  'local'     Alleen om op je eigen computer te bouwen en testen (http://localhost): dan staat
//                      alles in deze ene browser en raak je de echte klassen niet aan.
//                      Toch met de live database testen op localhost? Open de site met ?live.
//
// De publishable key is bedoeld om openbaar in de frontend te staan; Row Level Security in
// supabase/schema.sql bepaalt wat ermee kan. Zet hier NOOIT de service_role of secret key neer.

const lokaal = ['localhost', '127.0.0.1'].includes(location.hostname);
const liveTest = new URLSearchParams(location.search).has('live');

export const CONFIG = {
  mode: lokaal && !liveTest ? 'local' : 'supabase',
  supabase: {
    url: 'https://jvlwexjqiloaokzdjghm.supabase.co',
    anonKey: 'sb_publishable_Ujpfaiid3Vadu2QNYgdDAg_dYDv6YVu',
  },
  // Klasstatus: zo vaak ophalen als realtime wegvalt, en als vangnet terwijl realtime werkt (ms).
  pollIntervalMs: 4000,
  pollBackupMs: 20000,
  appName: 'ICTassen',
};
