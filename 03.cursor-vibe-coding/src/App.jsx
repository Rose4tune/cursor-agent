import React from 'react';
import KanbanBoard from './components/KanbanBoard';

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 text-center">
            칸반 보드
          </h1>
          <p className="text-center text-gray-600 mt-2">
            실시간 협업 작업 관리 시스템
          </p>
        </header>
        <KanbanBoard />
      </div>
    </div>
  );
}
