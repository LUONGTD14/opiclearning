import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { ExamSession } from '../types';
import { AvatarPlayer } from '../components/AvatarPlayer';
import { AudioRecorder } from '../components/AudioRecorder';
import { Loader2, Clock, FastForward } from 'lucide-react';

interface ExamPageProps {
  sessionId: string;
  onExamCompleted: (session: ExamSession) => void;
}

export const ExamPage: React.FC<ExamPageProps> = ({ sessionId, onExamCompleted }) => {
  const [session, setSession] = useState<ExamSession | null>(null);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [phase, setPhase] = useState<'THINKING' | 'RECORDING' | 'SUBMITTING'>('THINKING');
  const [thinkingSeconds, setThinkingSeconds] = useState<number>(5);
  const [loading, setLoading] = useState<boolean>(true);
  const [transcriptInput, setTranscriptInput] = useState<string>('');

  useEffect(() => {
    async function loadExam() {
      try {
        const data = await api.getExamDetail(sessionId);
        setSession(data);
        if (data.answers && data.answers.length > 0) {
          setCurrentIndex(Math.min(data.answers.length, 14));
        }
      } catch (err) {
        console.error('Error fetching exam detail:', err);
      } finally {
        setLoading(false);
      }
    }
    loadExam();
  }, [sessionId]);

  useEffect(() => {
    let timer: any = null;
    if (phase === 'THINKING') {
      setThinkingSeconds(5);
      timer = setInterval(() => {
        setThinkingSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setPhase('RECORDING');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [currentIndex, phase]);

  const currentQuestion = session?.answers[currentIndex]?.question_details || null;
  const activeQuestion = currentQuestion;

  const handleRecordingComplete = async (audioBlob: Blob, duration: number) => {
    setPhase('SUBMITTING');
    try {
      const formData = new FormData();
      formData.append('question_id', String(activeQuestion?.id || 1));
      formData.append('question_order', String(currentIndex + 1));
      formData.append('audio', audioBlob, `q${currentIndex + 1}.webm`);
      formData.append('transcript', transcriptInput);
      formData.append('duration_seconds', String(duration));

      const res = await api.submitAnswer(sessionId, formData);
      
      setTranscriptInput('');

      if (currentIndex + 1 >= (session?.answers?.length || 12) || res.session_status === 'COMPLETED') {
        const finalSession = await api.getExamDetail(sessionId);
        onExamCompleted(finalSession);
      } else {
        setCurrentIndex(currentIndex + 1);
        setPhase('THINKING');
      }
    } catch (err) {
      console.error('Error submitting answer:', err);
      alert('Đã xảy ra lỗi khi nộp bài thu âm. Vui lòng thử lại.');
      setPhase('RECORDING');
    }
  };

  const handleSkipThinking = () => {
    setPhase('RECORDING');
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px', color: 'var(--text-muted)' }}>
        <Loader2 size={36} className="animate-spin" style={{ margin: '0 auto 12px auto' }} />
        Đang tải thông tin phòng thi OPIc...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '24px 16px' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="badge badge-cyan">Phòng Thi Ảo OPIc Real-time</span>
          <span className="badge badge-indigo">Session: {sessionId.slice(0, 8)}</span>
        </div>

        {phase === 'THINKING' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--warning)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={16} /> Thời gian đọc & chuẩn bị: {thinkingSeconds}s
            </span>
            <button className="btn btn-secondary" onClick={handleSkipThinking} style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
              Bắt Đầu Nói Ngay <FastForward size={14} />
            </button>
          </div>
        )}
      </div>

      {activeQuestion ? (
        <AvatarPlayer
          questionText={activeQuestion.question_text}
          topicName={activeQuestion.topic_name}
          questionType={activeQuestion.question_type}
          questionOrder={currentIndex + 1}
          totalQuestions={session?.answers?.length || 12}
        />
      ) : (
        <div className="glass-card" style={{ padding: '32px', textAlign: 'center', marginBottom: '24px' }}>
          <p style={{ color: 'var(--text-muted)' }}>Đang chuẩn bị dữ liệu câu hỏi #{currentIndex + 1}...</p>
        </div>
      )}

      <div className="glass-card" style={{ padding: '20px', maxWidth: '650px', margin: '0 auto 24px auto' }}>
        <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
          Gõ thử/Dán văn bản bài nói (Optional - Hỗ trợ phân tích AI chính xác hơn):
        </label>
        <textarea
          rows={3}
          value={transcriptInput}
          onChange={(e) => setTranscriptInput(e.target.value)}
          placeholder="Nhập nội dung bài nói nếu muốn hệ thống chấm điểm ngữ pháp & từ vựng chi tiết hơn..."
          style={{
            width: '100%',
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            border: '1px solid var(--border-color)',
            borderRadius: '8px',
            color: '#fff',
            padding: '10px',
            fontSize: '0.9rem',
            fontFamily: 'var(--font-sans)',
            outline: 'none'
          }}
        />
      </div>

      {phase === 'SUBMITTING' ? (
        <div className="glass-card" style={{ padding: '40px', textAlign: 'center', maxWidth: '650px', margin: '0 auto' }}>
          <Loader2 size={32} className="animate-spin" style={{ margin: '0 auto 12px auto', color: '#6366f1' }} />
          <p style={{ fontWeight: 600 }}>Đang lưu tệp thu âm & phân tích chỉ số bài nói qua Django API...</p>
        </div>
      ) : (
        <AudioRecorder
          onRecordingComplete={handleRecordingComplete}
          disabled={phase === 'THINKING'}
        />
      )}

    </div>
  );
};
