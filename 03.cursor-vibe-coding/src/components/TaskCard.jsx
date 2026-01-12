import React from 'react';
import { Draggable } from '@hello-pangea/dnd';

export default function TaskCard({ card, index, onClick }) {
  return (
    <Draggable draggableId={card.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={onClick}
          className={`
            bg-white rounded-lg p-4 shadow-sm border border-gray-200
            hover:shadow-md hover:border-gray-300
            cursor-pointer transition-all duration-200
            ${snapshot.isDragging ? 'shadow-lg rotate-2 ring-2 ring-blue-400' : ''}
          `}
        >
          <h3 className="font-semibold text-gray-800 mb-2 line-clamp-2">
            {card.title}
          </h3>
          
          {card.description && (
            <p className="text-sm text-gray-600 line-clamp-3">
              {card.description}
            </p>
          )}

          <div className="mt-3 flex items-center justify-between text-xs text-gray-400">
            <span>
              {new Date(card.created_at).toLocaleDateString('ko-KR', {
                month: 'short',
                day: 'numeric',
              })}
            </span>
            <div className="flex items-center space-x-1">
              <svg
                className="w-3 h-3"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
}
