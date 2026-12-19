// Platformconfiguratie. Dit is het enige bestand dat je aanpast om van demo naar cloud te gaan.
//
// Modus A  'local'     Demo/offline. Alles in localStorage van deze browser. Geen server nodig.
// Modus B  'supabase'  Gratis Supabase-project. Vul url en anonKey in (Project Settings > API).
//
// De anon key is bedoeld om openbaar in de frontend te staan; Row Level Security in
// supabase/schema.sql bepaalt wat ermee kan. Zet hier NOOIT de service_role key neer.

export const CONFIG = {
  mode: 'local',
  supabase: {
    url: 'https://jvlwexjqiloaokzdjghm.supabase.co/rest/v1/',
    anonKey: 'sb_publishable_Ujpfaiid3Vadu2QNYgdDAg_dYDv6YVu',
  },
  // Hoe vaak leerlingschermen de klasstatus opnieuw ophalen als realtime wegvalt (ms).
  pollIntervalMs: 5000,
  appName: 'ICTassen',
};
