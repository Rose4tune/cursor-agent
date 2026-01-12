import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// 환경 변수가 없는 경우 경고만 출력하고 더미 클라이언트 생성
if (!supabaseUrl || !supabaseKey) {
  console.error(
    '⚠️ Supabase 환경 변수가 설정되지 않았습니다.\n' +
    '.env 파일을 생성하고 다음 변수를 설정하세요:\n' +
    'VITE_SUPABASE_URL=your-project-url\n' +
    'VITE_SUPABASE_ANON_KEY=your-anon-key\n\n' +
    '자세한 설정 방법은 SETUP_GUIDE.md를 참고하세요.'
  );
}

// 환경 변수가 없어도 앱이 실행되도록 더미 값 사용
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseKey || 'placeholder-key'
);

// Supabase 설정 여부를 확인할 수 있는 유틸리티 함수
export const isSupabaseConfigured = () => {
  return !!(supabaseUrl && supabaseKey);
};
