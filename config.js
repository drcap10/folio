// =====================================================
//  Folio — API 설정 파일
//  아래 4가지 값을 채우면 영구 저장이 활성화됩니다.
// =====================================================

const CONFIG = {
  // ── Supabase ──────────────────────────────────────
  // https://supabase.com → 프로젝트 → Settings → API
  SUPABASE_URL:      'https://gubelfuervzrlbtxusoo.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd1YmVsZnVlcnZ6cmxidHh1c29vIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYwNjQwMjQsImV4cCI6MjA5MTY0MDAyNH0.z84m6Dr23HOvJ-DHIUlmzmeyFpcnoP4P8ieVn9v9QAI',

  // ── Cloudinary ────────────────────────────────────
  // https://cloudinary.com → Dashboard
  CLOUDINARY_CLOUD_NAME:    'dz2kygdeq',
  CLOUDINARY_UPLOAD_PRESET: 'ml_default',
};

/**
 * 4가지 키가 모두 입력됐으면 true
 */
function isConfigured() {
  return !!(
    CONFIG.SUPABASE_URL      &&
    CONFIG.SUPABASE_ANON_KEY &&
    CONFIG.CLOUDINARY_CLOUD_NAME &&
    CONFIG.CLOUDINARY_UPLOAD_PRESET
  );
}
