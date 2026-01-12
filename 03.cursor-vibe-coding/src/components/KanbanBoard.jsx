import React, { useState } from 'react';
import { DragDropContext } from '@hello-pangea/dnd';
import { useKanban } from '../hooks/useKanban';
import KanbanLane from './KanbanLane';
import TaskModal from './TaskModal';

const LANES = [
  { id: 'TODO', title: 'To Do', color: 'bg-gray-100' },
  { id: 'IN_PROGRESS', title: 'In Progress', color: 'bg-blue-100' },
  { id: 'DONE', title: 'Done', color: 'bg-green-100' },
];

export default function KanbanBoard() {
  const { lanes, loading, error, createCard, updateCard, deleteCard, moveCard } = useKanban();
  const [selectedCard, setSelectedCard] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleDragEnd = async (result) => {
    const { draggableId, source, destination } = result;

    // 드롭 영역이 없거나 같은 위치에 드롭한 경우
    if (!destination) return;
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    try {
      await moveCard(
        draggableId,
        source.droppableId,
        destination.droppableId,
        destination.index
      );
    } catch (err) {
      console.error('드래그 앤 드롭 실패:', err);
    }
  };

  const handleCardClick = (card) => {
    setSelectedCard(card);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedCard(null);
  };

  const handleSaveCard = async (updates) => {
    try {
      if (selectedCard) {
        await updateCard(selectedCard.id, updates);
      }
      handleCloseModal();
    } catch (err) {
      console.error('카드 저장 실패:', err);
    }
  };

  const handleDeleteCard = async () => {
    try {
      if (selectedCard) {
        await deleteCard(selectedCard.id);
        handleCloseModal();
      }
    } catch (err) {
      console.error('카드 삭제 실패:', err);
    }
  };

  const handleCreateCard = async (laneId) => {
    const title = prompt('카드 제목을 입력하세요:');
    if (!title) return;

    const description = prompt('카드 설명을 입력하세요 (선택사항):');

    try {
      await createCard(title, description || '', laneId);
    } catch (err) {
      console.error('카드 생성 실패:', err);
      alert('카드 생성에 실패했습니다.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-xl text-gray-600">로딩 중...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-xl text-red-600">
          에러 발생: {error}
          <br />
          <span className="text-sm">Supabase 설정을 확인해주세요.</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {LANES.map((lane) => (
            <KanbanLane
              key={lane.id}
              laneId={lane.id}
              title={lane.title}
              color={lane.color}
              cards={lanes[lane.id] || []}
              onCardClick={handleCardClick}
              onCreateCard={() => handleCreateCard(lane.id)}
            />
          ))}
        </div>
      </DragDropContext>

      {isModalOpen && selectedCard && (
        <TaskModal
          card={selectedCard}
          onClose={handleCloseModal}
          onSave={handleSaveCard}
          onDelete={handleDeleteCard}
        />
      )}
    </>
  );
}
