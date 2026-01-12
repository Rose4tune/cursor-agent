# 🚀 칸반 보드 프로젝트 설정 가이드

이 가이드는 프로젝트를 처음부터 실행하는 방법을 단계별로 안내합니다.

## 📋 목차

1. [사전 요구사항](#1-사전-요구사항)
2. [의존성 설치](#2-의존성-설치)
3. [Supabase 프로젝트 설정](#3-supabase-프로젝트-설정)
4. [환경 변수 설정](#4-환경-변수-설정)
5. [개발 서버 실행](#5-개발-서버-실행)
6. [기능 테스트](#6-기능-테스트)
7. [문제 해결](#7-문제-해결)

---

## 1. 사전 요구사항

### 필수 소프트웨어

- **Node.js 18+** 설치 확인
  ```bash
  node --version  # v18.0.0 이상이어야 함
  npm --version   # 9.0.0 이상 권장
  ```

- **Git** 설치 (선택사항)
  ```bash
  git --version
  ```

### Supabase 계정

- [https://supabase.com](https://supabase.com) 회원가입
- 무료 플랜으로 충분합니다 (2개 프로젝트까지 무료)

---

## 2. 의존성 설치

프로젝트 루트 디렉토리에서 다음 명령어를 실행합니다:

```bash
npm install
```

### 설치되는 주요 패키지

| 패키지 | 용도 |
|--------|------|
| `react` | UI 라이브러리 |
| `@hello-pangea/dnd` | 드래그 앤 드롭 기능 |
| `@supabase/supabase-js` | Supabase 클라이언트 |
| `tailwindcss` | CSS 프레임워크 |
| `vite` | 빌드 도구 |

**예상 소요 시간:** 1-2분

---

## 3. Supabase 프로젝트 설정

### 3.1 프로젝트 생성

1. **Supabase 대시보드 접속**
   - [https://app.supabase.com](https://app.supabase.com) 로그인

2. **새 프로젝트 생성**
   - "New Project" 클릭
   - **Organization**: 기존 조직 선택 또는 새로 생성
   - **Project Name**: `kanban-board` (원하는 이름)
   - **Database Password**: 강력한 비밀번호 생성 (저장해두기!)
   - **Region**: `Northeast Asia (Seoul)` 선택 (한국 기준)
   - "Create new project" 클릭

3. **프로젝트 생성 대기**
   - 약 2-3분 소요
   - 진행 상황이 화면에 표시됨

### 3.2 데이터베이스 테이블 생성

프로젝트가 준비되면:

1. **SQL Editor 열기**
   - 왼쪽 메뉴에서 🛠️ "SQL Editor" 클릭
   - "New query" 클릭

2. **테이블 생성 쿼리 실행**

아래 SQL을 복사하여 붙여넣고 **RUN** 버튼 클릭:

```sql
-- 1. kanban_cards 테이블 생성
CREATE TABLE kanban_cards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  lane_id TEXT NOT NULL CHECK (lane_id IN ('TODO', 'IN_PROGRESS', 'DONE')),
  position DOUBLE PRECISION DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. 인덱스 생성 (성능 최적화)
CREATE INDEX idx_kanban_cards_lane_position ON kanban_cards(lane_id, position);

-- 3. 실시간 기능 활성화
ALTER PUBLICATION supabase_realtime ADD TABLE kanban_cards;

-- 4. RLS(Row Level Security) 활성화
ALTER TABLE kanban_cards ENABLE ROW LEVEL SECURITY;

-- 5. Public Access 정책 설정 (모든 사용자 읽기/쓰기 가능)
CREATE POLICY "Public Access" ON kanban_cards 
FOR ALL 
USING (true) 
WITH CHECK (true);

-- 6. 테스트 데이터 삽입 (선택사항)
INSERT INTO kanban_cards (title, description, lane_id, position) VALUES
('프로젝트 기획서 작성', '칸반 보드 프로젝트의 전체 기획안을 작성합니다.', 'TODO', 1000),
('UI 디자인 시안', 'Figma로 메인 화면 디자인을 완성합니다.', 'TODO', 2000),
('백엔드 API 개발', 'Supabase를 이용한 RESTful API 구축', 'IN_PROGRESS', 1000),
('프론트엔드 구현', 'React 컴포넌트 개발 진행 중', 'IN_PROGRESS', 2000),
('로고 디자인 완료', '브랜드 아이덴티티가 반영된 로고 제작', 'DONE', 1000);
```

3. **실행 결과 확인**
   - 화면 하단에 "Success. No rows returned" 메시지 확인
   - 왼쪽 메뉴 "Table Editor"에서 `kanban_cards` 테이블 확인

### 3.3 Realtime 기능 확인

1. **Database → Replication 메뉴 이동**
2. **supabase_realtime** publication 확인
3. `kanban_cards` 테이블이 체크되어 있는지 확인

---

## 4. 환경 변수 설정

### 4.1 API 키 확인

1. **Supabase 대시보드에서 Settings 클릭**
   - 왼쪽 하단 ⚙️ Settings → API

2. **다음 정보 복사**
   - **Project URL**: `https://xxxxx.supabase.co` 형태
   - **anon public**: `eyJhbGciOiJ...` 로 시작하는 긴 문자열

### 4.2 `.env` 파일 생성

프로젝트 **루트 디렉토리**에 `.env` 파일을 생성합니다:

```bash
# 터미널에서 실행 (맥/리눅스)
touch .env

# 또는 직접 파일 생성
```

`.env` 파일 내용:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

> ⚠️ **중요:** 
> - `your-project-id`를 실제 프로젝트 ID로 변경
> - `VITE_` 접두사는 필수입니다 (Vite 환경 변수 규칙)
> - 이 파일은 Git에 커밋하지 마세요 (`.gitignore`에 포함되어 있음)

### 4.3 환경 변수 검증

`.env` 파일이 올바르게 설정되었는지 확인:

```bash
# 파일 존재 확인
ls -la .env

# 내용 확인 (민감 정보 주의)
cat .env
```

---

## 5. 개발 서버 실행

### 5.1 서버 시작

```bash
npm run dev
```

### 5.2 예상 출력

```
VITE v5.0.12  ready in 500 ms

➜  Local:   http://localhost:3000/
➜  Network: use --host to expose
➜  press h to show help
```

### 5.3 브라우저 접속

자동으로 브라우저가 열리지 않으면:
- [http://localhost:3000](http://localhost:3000) 직접 접속

### 5.4 정상 작동 확인

다음 요소들이 화면에 표시되어야 합니다:
- ✅ "칸반 보드" 제목
- ✅ 3개의 레인 (To Do, In Progress, Done)
- ✅ 테스트 데이터 카드들 (3.2에서 삽입한 경우)
- ✅ 각 레인 상단의 `+` 버튼

---

## 6. 기능 테스트

### 6.1 카드 생성 테스트

1. **"To Do" 레인 상단의 `+` 버튼 클릭**
2. 프롬프트에 제목 입력 (예: "새로운 작업")
3. 설명 입력 (선택사항)
4. 카드가 레인에 추가되는지 확인

### 6.2 드래그 앤 드롭 테스트

1. **카드를 마우스로 드래그**
2. 다른 레인으로 이동
3. 카드가 새 위치에 고정되는지 확인

### 6.3 카드 수정 테스트

1. **카드 클릭**
2. 모달이 열리는지 확인
3. 제목/설명 수정 후 "저장" 클릭
4. 변경사항이 반영되는지 확인

### 6.4 카드 삭제 테스트

1. **카드 클릭 → 모달 하단 "삭제" 버튼**
2. 확인 다이얼로그에서 "확인"
3. 카드가 삭제되는지 확인

### 6.5 실시간 동기화 테스트

1. **두 개의 브라우저 탭 열기** (또는 시크릿 모드)
   - 탭 1: http://localhost:3000
   - 탭 2: http://localhost:3000

2. **탭 1에서 카드 생성**
3. **탭 2에서 즉시 반영되는지 확인**

4. **탭 1에서 카드 이동**
5. **탭 2에서 실시간으로 움직이는지 확인**

---

## 7. 문제 해결

### 🔴 "Supabase URL과 Anon Key를 설정해주세요" 에러

**원인:** 환경 변수가 제대로 로드되지 않음

**해결방법:**
1. `.env` 파일이 프로젝트 루트에 있는지 확인
2. 변수 이름이 `VITE_` 접두사로 시작하는지 확인
3. 개발 서버 재시작 (`Ctrl+C` 후 `npm run dev`)
4. `.env` 파일에 공백이나 따옴표가 없는지 확인
   ```env
   # ❌ 잘못된 예시
   VITE_SUPABASE_URL="https://xxx.supabase.co"
   
   # ✅ 올바른 예시
   VITE_SUPABASE_URL=https://xxx.supabase.co
   ```

### 🔴 "Failed to fetch" 또는 네트워크 에러

**원인:** Supabase 프로젝트 URL이 잘못되었거나 네트워크 문제

**해결방법:**
1. Supabase 대시보드에서 Project URL 재확인
2. 브라우저 개발자 도구 (F12) → Console 탭 확인
3. 방화벽/VPN이 Supabase 접속을 차단하는지 확인

### 🔴 실시간 동기화가 작동하지 않음

**원인:** Realtime 기능이 활성화되지 않음

**해결방법:**
1. Supabase SQL Editor에서 다시 실행:
   ```sql
   ALTER PUBLICATION supabase_realtime ADD TABLE kanban_cards;
   ```
2. Database → Replication 메뉴에서 활성화 확인
3. 브라우저 콘솔에서 Realtime 연결 로그 확인

### 🔴 드래그 앤 드롭이 작동하지 않음

**원인:** 의존성 설치 문제 또는 브라우저 호환성

**해결방법:**
1. 의존성 재설치:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```
2. 최신 Chrome/Firefox 브라우저 사용
3. 브라우저 캐시 클리어 (Ctrl+Shift+R)

### 🔴 카드가 생성되지 않음

**원인:** RLS 정책 문제

**해결방법:**
1. Supabase Dashboard → Authentication → Policies
2. `kanban_cards` 테이블에 "Public Access" 정책 확인
3. 없다면 다시 생성:
   ```sql
   CREATE POLICY "Public Access" ON kanban_cards 
   FOR ALL 
   USING (true) 
   WITH CHECK (true);
   ```

### 🔴 포트 3000이 이미 사용 중

**원인:** 다른 프로세스가 포트 사용 중

**해결방법:**
1. 다른 포트로 실행:
   ```bash
   npm run dev -- --port 3001
   ```
2. 또는 `vite.config.js`에서 포트 변경:
   ```javascript
   export default defineConfig({
     plugins: [react()],
     server: {
       port: 3001, // 원하는 포트로 변경
     },
   });
   ```

---

## 🎉 설정 완료!

모든 테스트가 통과했다면 프로젝트가 정상적으로 작동하는 것입니다!

### 다음 단계

- 📖 [README.md](./README.md) - 프로젝트 개요 및 기술 스택
- 📋 [task.md](./task.md) - 개발 단계별 태스크 목록
- 🎨 Tailwind CSS로 스타일 커스터마이징
- 🚀 Vercel에 배포하기

---

## 📞 도움이 필요하신가요?

- Supabase 문서: [https://supabase.com/docs](https://supabase.com/docs)
- React 문서: [https://react.dev](https://react.dev)
- Tailwind CSS: [https://tailwindcss.com/docs](https://tailwindcss.com/docs)

**Happy Coding! 🚀**
