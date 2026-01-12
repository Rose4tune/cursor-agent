# TRD (Technical Requirement Document)

## 2.1 기술 스택 및 환경

- **Frontend:** React (Vite), Tailwind CSS, `@hello-pangea/dnd`
- **Backend:** Supabase (Database, Realtime)
- **Deployment:** Vercel

## 2.2 폴더 구조 (Directory Structure)

기능 구현의 효율성을 위해 **역할별로 간결하게 분리**한 구조입니다.

```text
src/
├── components/          # UI 컴포넌트
│   ├── KanbanBoard.jsx  # 전체 보드 레이아웃 (DnD Context 포함)
│   ├── KanbanLane.jsx   # 개별 레인 (Droppable 영역)
│   ├── TaskCard.jsx     # 개별 카드 (Draggable 객체)
│   └── TaskModal.jsx    # 상세 보기 모달
│
├── hooks/               # 비즈니스 로직 분리
│   └── useKanban.js     # 데이터 Fetch, Grouping, Realtime 구독, CRUD 함수 모음
│
├── lib/                 # 설정 파일
│   └── supabase.js      # Supabase Client 초기화 객체
│
├── App.jsx              # 메인 엔트리
└── main.jsx             # React Root
```

## 2.3 데이터베이스 스키마 (Database Schema)

**Table:** `kanban_cards`

| 컬럼명         | 타입          | 설명            | 비고                          |
| :------------- | :------------ | :-------------- | :---------------------------- |
| `id`           | `uuid`        | PK              | `gen_random_uuid()`           |
| `title`        | `text`        | 카드 제목       | Not Null                      |
| `description`  | `text`        | 상세 내용       | Nullable                      |
| **`lane_id`**  | `text`        | **그룹핑 기준** | 'TODO', 'IN_PROGRESS', 'DONE' |
| **`position`** | `float8`      | **정렬 기준**   | DnD 사이값 계산용             |
| `created_at`   | `timestamptz` | 생성일          | 정렬 보조 기준                |

**SQL 실행 코드 (Supabase SQL Editor):**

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

-- 실시간 기능 및 보안 정책 설정
ALTER PUBLICATION supabase_realtime ADD TABLE kanban_cards;
ALTER TABLE kanban_cards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Access" ON kanban_cards FOR ALL USING (true) WITH CHECK (true);
```

## 2.4 핵심 로직 구현 상세

### 1. 데이터 그루핑 (Grouping Logic)

DB는 Flat하게 데이터를 주므로, 프론트엔드(`useKanban.js`)에서 이를 레인별로 묶어줘야 합니다.

```javascript
// useKanban.js 내부 예시
const [lanes, setLanes] = useState({ TODO: [], IN_PROGRESS: [], DONE: [] });

const fetchAndGroup = async () => {
  const { data } = await supabase
    .from('kanban_cards')
    .select('*')
    .order('position', { ascending: true }); // 위치 순서대로 가져오기

  // 그룹핑 수행
  const grouped = {
    TODO: data.filter(c => c.lane_id === 'TODO'),
    IN_PROGRESS: data.filter(c => c.lane_id === 'IN_PROGRESS'),
    DONE: data.filter(c => c.lane_id === 'DONE'),
  };
  setLanes(grouped);
};
```

### 2. 드래그 앤 드롭 업데이트 (DnD Logic)

카드를 이동할 때 `lane_id`(그룹 변경)와 `position`(순서 변경)을 동시에 업데이트합니다.

```javascript
const onDragEnd = async ({ draggableId, source, destination }) => {
  if (!destination) return;

  // 1. Optimistic Update (화면 먼저 갱신)
  // ... (setLanes를 통해 로컬 상태 먼저 변경하여 반응성 확보)

  // 2. DB Update
  // destination.index를 기반으로 새로운 position 값 계산 (앞뒤 카드의 중간값 등)
  const newPosition = calculateNewPosition(destination.index, destination.droppableId);

  await supabase
    .from('kanban_cards')
    .update({
      lane_id: destination.droppableId, // 이동한 레인 ID
      position: newPosition             // 새로 계산된 위치값
    })
    .eq('id', draggableId);
};
```

### 3. 실시간 구독 (Realtime Logic)

단순히 데이터를 다시 불러오는 전략(Refetching)을 사용하여 데이터 일관성을 쉽게 유지합니다.

```javascript
useEffect(() => {
  fetchAndGroup(); // 초기 로딩

  const subscription = supabase
    .channel('kanban_channel')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'kanban_cards' },
      () => {
        // 누가 DB를 건드리면, 나도 데이터를 다시 받아와서 화면 갱신
        fetchAndGroup();
      }
    )
    .subscribe();

  return () => supabase.removeChannel(subscription);
}, []);
```
