import { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const LANE_IDS = ['TODO', 'IN_PROGRESS', 'DONE'];

export function useKanban() {
  const [lanes, setLanes] = useState({
    TODO: [],
    IN_PROGRESS: [],
    DONE: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Supabase 설정 확인
  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setError(
        'Supabase가 설정되지 않았습니다. ' +
        '.env 파일을 생성하고 VITE_SUPABASE_URL과 VITE_SUPABASE_ANON_KEY를 설정해주세요. ' +
        '자세한 내용은 SETUP_GUIDE.md를 참고하세요.'
      );
      setLoading(false);
    }
  }, []);

  // 데이터 가져오기 및 그루핑
  const fetchAndGroup = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('kanban_cards')
        .select('*')
        .order('position', { ascending: true });

      if (error) throw error;

      // 레인별로 그룹핑
      const grouped = {
        TODO: data.filter(card => card.lane_id === 'TODO'),
        IN_PROGRESS: data.filter(card => card.lane_id === 'IN_PROGRESS'),
        DONE: data.filter(card => card.lane_id === 'DONE'),
      };

      setLanes(grouped);
      setError(null);
    } catch (err) {
      console.error('데이터 로딩 실패:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // 카드 생성
  const createCard = useCallback(async (title, description, laneId) => {
    try {
      const { data, error } = await supabase
        .from('kanban_cards')
        .insert({
          title,
          description,
          lane_id: laneId,
          position: Date.now() + Math.random(), // 고유한 position 값
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('카드 생성 실패:', err);
      throw err;
    }
  }, []);

  // 카드 수정
  const updateCard = useCallback(async (id, updates) => {
    try {
      const { data, error } = await supabase
        .from('kanban_cards')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('카드 수정 실패:', err);
      throw err;
    }
  }, []);

  // 카드 삭제
  const deleteCard = useCallback(async (id) => {
    try {
      const { error } = await supabase
        .from('kanban_cards')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (err) {
      console.error('카드 삭제 실패:', err);
      throw err;
    }
  }, []);

  // 드래그 앤 드롭 처리
  const moveCard = useCallback(async (cardId, sourceLaneId, destLaneId, destIndex) => {
    try {
      // Optimistic Update
      setLanes(prev => {
        const newLanes = { ...prev };
        const sourceCards = [...newLanes[sourceLaneId]];
        const destCards = sourceLaneId === destLaneId 
          ? sourceCards 
          : [...newLanes[destLaneId]];

        // 원본 레인에서 카드 제거
        const cardIndex = sourceCards.findIndex(card => card.id === cardId);
        const [movedCard] = sourceCards.splice(cardIndex, 1);

        // 대상 레인에 카드 추가
        if (sourceLaneId !== destLaneId) {
          destCards.splice(destIndex, 0, movedCard);
          newLanes[sourceLaneId] = sourceCards;
          newLanes[destLaneId] = destCards;
        } else {
          sourceCards.splice(destIndex, 0, movedCard);
          newLanes[sourceLaneId] = sourceCards;
        }

        return newLanes;
      });

      // 새로운 position 계산
      const targetLaneCards = lanes[destLaneId];
      let newPosition;

      if (targetLaneCards.length === 0) {
        newPosition = Date.now();
      } else if (destIndex === 0) {
        newPosition = targetLaneCards[0].position - 1000;
      } else if (destIndex >= targetLaneCards.length) {
        newPosition = targetLaneCards[targetLaneCards.length - 1].position + 1000;
      } else {
        const prevPosition = targetLaneCards[destIndex - 1].position;
        const nextPosition = targetLaneCards[destIndex].position;
        newPosition = (prevPosition + nextPosition) / 2;
      }

      // DB 업데이트
      const { error } = await supabase
        .from('kanban_cards')
        .update({
          lane_id: destLaneId,
          position: newPosition,
        })
        .eq('id', cardId);

      if (error) throw error;
    } catch (err) {
      console.error('카드 이동 실패:', err);
      // 에러 발생 시 데이터 다시 불러오기
      fetchAndGroup();
      throw err;
    }
  }, [lanes, fetchAndGroup]);

  // 초기 데이터 로딩 및 Realtime 구독
  useEffect(() => {
    fetchAndGroup();

    const subscription = supabase
      .channel('kanban_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'kanban_cards' },
        (payload) => {
          console.log('Realtime 변경 감지:', payload);
          fetchAndGroup();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [fetchAndGroup]);

  return {
    lanes,
    loading,
    error,
    createCard,
    updateCard,
    deleteCard,
    moveCard,
    refetch: fetchAndGroup,
  };
}
