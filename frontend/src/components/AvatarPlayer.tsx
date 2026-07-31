import React, { useState } from 'react';
import { Volume2, RotateCcw } from 'lucide-react';

interface AvatarPlayerProps {
  questionText: string;
  topicName: string;
  questionType: string;
  questionOrder: number;
  totalQuestions: number;
}

export const AvatarPlayer: React.FC<AvatarPlayerProps> = ({
  questionText,
  topicName,
  questionType,
  questionOrder,
  totalQuestions,
}) => {
  const [replayCount, setReplayCount] = useState<number>(1); // 1 replay remaining
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  const handleReplay = () => {
    if (replayCount > 0) {
      setReplayCount(replayCount - 1);
      setIsPlaying(true);
      setTimeout(() => setIsPlaying(false), 4000);
    }
  };

  return (
    <div className="glass-card" style={{ padding: '32px', textAlign: 'center', marginBottom: '24px', position: 'relative' }}>
      
      {/* Question Header Status */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <span className="badge badge-cyan">
          Question {questionOrder} / {totalQuestions}
        </span>
        <span className="badge badge-indigo">
          Topic: {topicName} ({questionType})
        </span>
      </div>

      {/* Avatar Ava Circle */}
      <div style={{ position: 'relative', width: '130px', height: '130px', margin: '0 auto 20px auto' }}>
        <div style={{
          width: '100%',
          height: '100%',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: isPlaying ? '0 0 35px rgba(99, 102, 241, 0.8)' : '0 0 15px rgba(99, 102, 241, 0.3)',
          transition: 'box-shadow 0.3s ease'
        }}>
          <div style={{
            width: '110px',
            height: '110px',
            borderRadius: '50%',
            backgroundColor: '#0f172a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            gap: '4px'
          }}>
            <Volume2 size={36} color={isPlaying ? '#22d3ee' : '#818cf8'} className={isPlaying ? 'animate-bounce' : ''} />
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#f8fafc', letterSpacing: '1px' }}>AVA</span>
          </div>
        </div>

        {/* Status Indicator */}
        <div style={{
          position: 'absolute',
          bottom: '4px',
          right: '8px',
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          backgroundColor: isPlaying ? '#10b981' : '#64748b',
          border: '3px solid #0f172a'
        }} />
      </div>

      {/* Question Speech Bubble */}
      <div style={{
        background: 'rgba(15, 23, 42, 0.8)',
        border: '1px solid var(--border-glow)',
        borderRadius: '16px',
        padding: '24px',
        maxWidth: '750px',
        margin: '0 auto 20px auto',
        textAlign: 'left',
        boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.4)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: '#818cf8', fontSize: '0.85rem', fontWeight: 700 }}>
          <Volume2 size={16} /> Giám sát OPIc Ava đọc câu hỏi:
        </div>
        <p style={{ fontSize: '1.1rem', lineHeight: 1.6, color: '#f8fafc', whiteSpace: 'pre-line', fontWeight: 500 }}>
          {questionText}
        </p>
      </div>

      {/* Replay Control */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px' }}>
        <button
          className="btn btn-secondary"
          onClick={handleReplay}
          disabled={replayCount <= 0}
          style={{ fontSize: '0.85rem', opacity: replayCount > 0 ? 1 : 0.5 }}
        >
          <RotateCcw size={14} /> Nghe Lại Câu Hỏi (Còn {replayCount} lần)
        </button>
      </div>

    </div>
  );
};
