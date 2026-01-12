import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import TaskCard from './TaskCard';

export default function KanbanLane({ laneId, title, color, cards, onCardClick, onCreateCard }) {
  return (
    <div className="flex flex-col h-full">
      <div className={`${color} rounded-t-lg px-4 py-3 flex items-center justify-between`}>
        <h2 className="text-lg font-semibold text-gray-800">
          {title}
          <span className="ml-2 text-sm font-normal text-gray-600">
            ({cards.length})
          </span>
        </h2>
        <button
          onClick={onCreateCard}
          className="text-gray-600 hover:text-gray-800 transition-colors"
          title="새 카드 추가"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      <Droppable droppableId={laneId}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`
              flex-1 bg-gray-50 rounded-b-lg p-4 min-h-[500px]
              ${snapshot.isDraggingOver ? 'bg-blue-50 ring-2 ring-blue-300' : ''}
              transition-colors duration-200
            `}
          >
            <div className="space-y-3">
              {cards.map((card, index) => (
                <TaskCard
                  key={card.id}
                  card={card}
                  index={index}
                  onClick={() => onCardClick(card)}
                />
              ))}
              {provided.placeholder}
            </div>

            {cards.length === 0 && !snapshot.isDraggingOver && (
              <div className="text-center text-gray-400 mt-8">
                카드를 추가하거나 드래그하세요
              </div>
            )}
          </div>
        )}
      </Droppable>
    </div>
  );
}
