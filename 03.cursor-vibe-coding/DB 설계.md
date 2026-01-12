# 📝 상세 DB 스키마 정의 (Supabase PostgreSQL)

단일 테이블 구조를 유지하되, 그루핑과 정렬을 명확히 하기 위한 컬럼을 추가했습니다.

## 1. 테이블 명세: `kanban_cards`

| 컬럼명 (Column) | 타입 (Type)   | 제약조건 (Constraints)           | 설명 (Description)                                                                                   |
| :-------------- | :------------ | :------------------------------- | :--------------------------------------------------------------------------------------------------- |
| `id`            | `uuid`        | PK, `default: gen_random_uuid()` | 각 카드의 고유 식별자                                                                                |
| `title`         | `text`        | Not Null                         | 업무 제목 (카드 내용)                                                                                |
| `description`   | `text`        | Nullable                         | 업무 상세 내용 (F-06 기능 대비)                                                                      |
| **`lane_id`**   | `text`        | Not Null                         | **그룹핑 핵심 키.** 카드가 속한 Lane의 ID<br>(예: `TODO`, `IN_PROGRESS`, `DONE`)                     |
| **`position`**  | `float8`      | `default: 0`                     | **정렬 핵심 키.** Lane 내에서의 카드 순서.<br>(Drag & Drop 시 사이값 계산 용이성을 위해 실수형 권장) |
| `created_at`    | `timestamptz` | `default: now()`                 | 생성 일시                                                                                            |

### 🔍 포인트 설명

1.  **`lane_id` (그룹핑):** 기존의 단순 `status` 대신 `lane_id`라는 이름을 사용하여, 이 컬럼이 **Lane(열)을 구분하는 기준**임을 명확히 합니다. 프론트엔드에서는 이 값을 기준으로 데이터를 필터링/그루핑하여 렌더링합니다.
2.  **`position` (정렬):** 칸반 보드는 Lane 안에서도 위/아래 순서가 중요합니다. `double precision` (float8) 타입을 사용하면, 카드 사이에 새 카드를 넣을 때 `(앞카드 + 뒷카드) / 2` 방식으로 순서를 계산하기 쉬워 업데이트 효율이 좋습니다.

---

## 2. SQL Setup (Supabase SQL Editor 실행용)

Supabase 대시보드의 **SQL Editor**에 복사해서 실행하면 즉시 테이블과 보안 정책이 생성됩니다.

```sql
-- 1. 기존 테이블이 있다면 삭제 (초기화용)
DROP TABLE IF EXISTS kanban_cards;

-- 2. kanban_cards 테이블 생성
CREATE TABLE kanban_cards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  lane_id TEXT NOT NULL CHECK (lane_id IN ('TODO', 'IN_PROGRESS', 'DONE')), -- Lane 데이터 무결성 보장
  position DOUBLE PRECISION DEFAULT 0, -- 순서 정렬용
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Realtime(실시간) 기능 활성화 (필수)
ALTER PUBLICATION supabase_realtime ADD TABLE kanban_cards;

-- 4. RLS(Row Level Security) 활성화
ALTER TABLE kanban_cards ENABLE ROW LEVEL SECURITY;

-- 5. 익명 사용자 접근 허용 정책 (누구나 읽기/쓰기/수정/삭제 가능)
CREATE POLICY "Public Access Policy"
ON kanban_cards
FOR ALL
USING (true)
WITH CHECK (true);
```
