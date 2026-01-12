-- =====================================================
-- 칸반 보드 프로젝트 - Supabase 데이터베이스 설정
-- =====================================================
-- 이 SQL 파일을 Supabase SQL Editor에서 실행하세요
-- (https://app.supabase.com → 프로젝트 선택 → SQL Editor)
-- =====================================================

-- 1. kanban_cards 테이블 생성
-- =====================================================
-- 칸반 보드의 모든 카드 정보를 저장하는 메인 테이블
-- =====================================================

CREATE TABLE IF NOT EXISTS kanban_cards (
  -- 기본 필드
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  
  -- 레인 구분 (CHECK 제약조건으로 유효성 검증)
  lane_id TEXT NOT NULL CHECK (lane_id IN ('TODO', 'IN_PROGRESS', 'DONE')),
  
  -- 드래그 앤 드롭 순서 (부동소수점으로 중간값 계산 가능)
  position DOUBLE PRECISION DEFAULT 0,
  
  -- 메타데이터
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. 인덱스 생성 (성능 최적화)
-- =====================================================
-- lane_id와 position을 함께 조회하는 쿼리 최적화
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_kanban_cards_lane_position 
ON kanban_cards(lane_id, position);

-- 3. 실시간 기능 활성화
-- =====================================================
-- Supabase Realtime을 통한 실시간 데이터 동기화
-- =====================================================

ALTER PUBLICATION supabase_realtime ADD TABLE kanban_cards;

-- 4. Row Level Security (RLS) 활성화
-- =====================================================
-- 프로덕션 환경에서는 적절한 보안 정책 설정 필요
-- =====================================================

ALTER TABLE kanban_cards ENABLE ROW LEVEL SECURITY;

-- 5. Public Access 정책 (개발/데모용)
-- =====================================================
-- ⚠️ 주의: 모든 사용자가 읽기/쓰기 가능
-- 프로덕션에서는 인증된 사용자만 접근 가능하도록 수정 필요
-- =====================================================

CREATE POLICY "Public Access - Select" 
ON kanban_cards 
FOR SELECT 
USING (true);

CREATE POLICY "Public Access - Insert" 
ON kanban_cards 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Public Access - Update" 
ON kanban_cards 
FOR UPDATE 
USING (true);

CREATE POLICY "Public Access - Delete" 
ON kanban_cards 
FOR DELETE 
USING (true);

-- 또는 단일 정책으로 통합 (위의 4개 정책 대신 사용 가능)
-- CREATE POLICY "Public Access" 
-- ON kanban_cards 
-- FOR ALL 
-- USING (true) 
-- WITH CHECK (true);

-- 6. 테스트 데이터 삽입 (선택사항)
-- =====================================================
-- 개발 및 테스트용 샘플 데이터
-- =====================================================

INSERT INTO kanban_cards (title, description, lane_id, position) VALUES
('프로젝트 기획서 작성', '칸반 보드 프로젝트의 전체 기획안을 작성합니다. PRD, TRD 문서를 포함합니다.', 'TODO', 1000),
('UI 디자인 시안 제작', 'Figma를 이용하여 메인 화면, 모달, 반응형 디자인을 완성합니다.', 'TODO', 2000),
('데이터베이스 스키마 설계', 'Supabase PostgreSQL 테이블 구조와 관계 정의', 'TODO', 3000),

('백엔드 API 개발', 'Supabase를 이용한 RESTful API 구축 및 Realtime 기능 구현', 'IN_PROGRESS', 1000),
('프론트엔드 컴포넌트 개발', 'React 함수형 컴포넌트로 KanbanBoard, Lane, Card 구현 중', 'IN_PROGRESS', 2000),
('드래그 앤 드롭 기능 구현', '@hello-pangea/dnd 라이브러리로 DnD 로직 구현 중', 'IN_PROGRESS', 3000),

('프로젝트 환경 설정', 'Vite, Tailwind CSS, ESLint 설정 완료', 'DONE', 1000),
('Git 저장소 생성', 'GitHub 리포지토리 생성 및 초기 커밋 완료', 'DONE', 2000),
('로고 디자인', '브랜드 아이덴티티가 반영된 로고 제작 완료', 'DONE', 3000);

-- =====================================================
-- 검증 쿼리 (설정이 올바른지 확인)
-- =====================================================

-- 1. 테이블 존재 확인
SELECT 
  table_name, 
  table_type
FROM information_schema.tables 
WHERE table_name = 'kanban_cards';

-- 2. 컬럼 정보 확인
SELECT 
  column_name, 
  data_type, 
  is_nullable, 
  column_default
FROM information_schema.columns 
WHERE table_name = 'kanban_cards'
ORDER BY ordinal_position;

-- 3. 인덱스 확인
SELECT 
  indexname, 
  indexdef
FROM pg_indexes 
WHERE tablename = 'kanban_cards';

-- 4. RLS 정책 확인
SELECT 
  policyname, 
  permissive, 
  roles, 
  cmd
FROM pg_policies 
WHERE tablename = 'kanban_cards';

-- 5. 데이터 확인
SELECT 
  COUNT(*) as total_cards,
  COUNT(*) FILTER (WHERE lane_id = 'TODO') as todo_count,
  COUNT(*) FILTER (WHERE lane_id = 'IN_PROGRESS') as in_progress_count,
  COUNT(*) FILTER (WHERE lane_id = 'DONE') as done_count
FROM kanban_cards;

-- =====================================================
-- 프로덕션 배포 전 체크리스트
-- =====================================================
-- 
-- [ ] RLS 정책을 인증된 사용자 전용으로 변경
-- [ ] 외래 키 관계 추가 (users 테이블 연동 시)
-- [ ] 백업 정책 설정
-- [ ] 성능 모니터링 설정
-- [ ] Rate Limiting 설정 (남용 방지)
-- 
-- =====================================================

-- 프로덕션용 RLS 정책 예시 (인증 필요)
-- =====================================================
-- 사용법: Public Access 정책 삭제 후 아래 정책 적용
-- =====================================================

/*
-- Public Access 정책 삭제
DROP POLICY IF EXISTS "Public Access" ON kanban_cards;
DROP POLICY IF EXISTS "Public Access - Select" ON kanban_cards;
DROP POLICY IF EXISTS "Public Access - Insert" ON kanban_cards;
DROP POLICY IF EXISTS "Public Access - Update" ON kanban_cards;
DROP POLICY IF EXISTS "Public Access - Delete" ON kanban_cards;

-- 인증된 사용자만 접근 가능
CREATE POLICY "Authenticated users can select" 
ON kanban_cards 
FOR SELECT 
USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert" 
ON kanban_cards 
FOR INSERT 
WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update" 
ON kanban_cards 
FOR UPDATE 
USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete" 
ON kanban_cards 
FOR DELETE 
USING (auth.role() = 'authenticated');
*/

-- =====================================================
-- 완료! 🎉
-- =====================================================
-- Supabase Dashboard에서 다음을 확인하세요:
-- 1. Table Editor → kanban_cards 테이블 존재
-- 2. Database → Replication → kanban_cards 체크됨
-- 3. Authentication → Policies → 4개 정책 활성화
-- =====================================================
