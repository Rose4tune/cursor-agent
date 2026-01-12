# 칸반 보드 (Kanban Board)

React + Supabase 기반 실시간 협업 칸반 보드 애플리케이션

## 🚀 주요 기능

- ✅ 드래그 앤 드롭으로 카드 이동
- ✅ 실시간 멀티 유저 동기화
- ✅ 카드 생성, 수정, 삭제 (CRUD)
- ✅ 레인별 작업 관리 (TODO, IN_PROGRESS, DONE)
- ✅ 반응형 디자인 (모바일/태블릿/데스크톱)

## 🛠️ 기술 스택

- **Frontend:** React 18 + Vite
- **Styling:** Tailwind CSS
- **Drag & Drop:** @hello-pangea/dnd
- **Backend:** Supabase (PostgreSQL + Realtime)
- **Deployment:** Vercel

## 📋 사전 준비사항

1. **Node.js 18+** 설치
2. **Supabase 계정** 생성 및 프로젝트 생성
3. Supabase에서 다음 SQL 실행:

```sql
-- 테이블 생성
CREATE TABLE kanban_cards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  lane_id TEXT NOT NULL CHECK (lane_id IN ('TODO', 'IN_PROGRESS', 'DONE')),
  position DOUBLE PRECISION DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 실시간 기능 활성화
ALTER PUBLICATION supabase_realtime ADD TABLE kanban_cards;

-- 보안 정책 설정 (Public Access)
ALTER TABLE kanban_cards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Access" ON kanban_cards FOR ALL USING (true) WITH CHECK (true);
```

## 🔧 설치 및 실행

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

`.env` 파일을 생성하고 Supabase 정보를 입력하세요:

```bash
cp .env.example .env
```

`.env` 파일 내용:
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

> Supabase 프로젝트 대시보드의 **Settings > API**에서 URL과 Anon Key를 확인할 수 있습니다.

### 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:3000` 접속

### 4. 프로덕션 빌드

```bash
npm run build
npm run preview
```

## 📁 프로젝트 구조

```
src/
├── components/          # UI 컴포넌트
│   ├── KanbanBoard.jsx  # 메인 보드 (DnD Context)
│   ├── KanbanLane.jsx   # 레인 컴포넌트
│   ├── TaskCard.jsx     # 카드 컴포넌트
│   └── TaskModal.jsx    # 상세 모달
├── hooks/               # 커스텀 훅
│   └── useKanban.js     # Supabase 연동 로직
├── lib/                 # 설정 파일
│   └── supabase.js      # Supabase 클라이언트
├── App.jsx              # 메인 앱
├── main.jsx             # React 엔트리
└── index.css            # Tailwind CSS
```

## 🎯 사용 방법

1. **카드 추가:** 각 레인 상단의 `+` 버튼 클릭
2. **카드 이동:** 카드를 드래그하여 다른 레인이나 위치로 이동
3. **카드 수정:** 카드 클릭 후 모달에서 제목/설명 수정
4. **카드 삭제:** 모달 하단의 "삭제" 버튼 클릭
5. **실시간 동기화:** 다른 사용자의 변경사항이 자동으로 반영됨

## 🚢 배포 (Vercel)

1. GitHub에 코드 푸시
2. [Vercel](https://vercel.com) 로그인 후 프로젝트 Import
3. 환경 변수 설정:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy 클릭

## 🔍 트러블슈팅

### "Supabase URL과 Anon Key를 설정해주세요" 에러
- `.env` 파일이 올바르게 생성되었는지 확인
- 환경 변수 이름이 `VITE_` 접두사로 시작하는지 확인
- 개발 서버 재시작 (`npm run dev`)

### 실시간 동기화가 작동하지 않음
- Supabase에서 Realtime 기능 활성화 확인:
  ```sql
  ALTER PUBLICATION supabase_realtime ADD TABLE kanban_cards;
  ```
- 브라우저 콘솔에서 Realtime 연결 에러 확인

### 드래그가 작동하지 않음
- `@hello-pangea/dnd` 패키지가 설치되었는지 확인
- 브라우저가 최신 버전인지 확인

## 📝 라이선스

MIT License

## 🤝 기여하기

이슈와 PR은 언제나 환영합니다!

---

Made with ❤️ using React + Supabase
