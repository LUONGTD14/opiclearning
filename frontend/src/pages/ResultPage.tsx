import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import type { ExamSession } from '../types';
import { Award, CheckCircle2, RotateCcw, MessageSquare } from 'lucide-react';

interface ResultPageProps {
  session: ExamSession;
  onRestart: () => void;
  onViewHistory: () => void;
}

export const ResultPage: React.FC<ResultPageProps> = ({ session, onRestart, onViewHistory }) => {
  useEffect(() => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {
      console.log('Confetti effect');
    }
  }, []);

  const score = session.estimated_score || 'IM2';
  const totalAnswers = session.answers?.length || 0;
  const avgWpm = totalAnswers > 0
    ? Math.round(session.answers.reduce((acc, a) => acc + (a.wpm || 0), 0) / totalAnswers)
    : 0;

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '24px 16px' }}>
      
      <div className="glass-card" style={{ padding: '40px', textAlign: 'center', marginBottom: '32px', position: 'relative', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute',
          top: '-50px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '250px',
          height: '250px',
          borderRadius: '50%',
          background: 'rgba(16, 185, 129, 0.15)',
          filter: 'blur(60px)'
        }} />

        <span className="badge badge-emerald" style={{ marginBottom: '12px' }}>
          <CheckCircle2 size={14} /> Hoàn Thành Bài Thi OPIc
        </span>

        <h1 style={{ fontSize: '2.4rem', fontWeight: 800, marginBottom: '12px' }}>
          Kết Quả Phân Tích & Dự Đoán Điểm Số
        </h1>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', background: 'rgba(16, 185, 129, 0.2)', border: '2px solid #10b981', padding: '16px 36px', borderRadius: '24px', margin: '16px 0' }}>
          <Award size={36} color="#34d399" />
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: '0.8rem', color: '#a7f3d0', textTransform: 'uppercase', letterSpacing: '1px' }}>Dự Đoán Cấp Độ OPIc</div>
            <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#ecfdf5', lineHeight: 1 }}>{score}</div>
          </div>
        </div>

        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          Target Level đăng ký: <b>{session.target_level}</b> | Ngày thi: {new Date(session.created_at).toLocaleDateString('vi-VN')}
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginTop: '28px' }}>
          <div className="glass-card" style={{ padding: '16px', textAlign: 'center' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '4px' }}>Tổng Số Câu Trả Lời</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f8fafc' }}>{totalAnswers} Câu</div>
          </div>

          <div className="glass-card" style={{ padding: '16px', textAlign: 'center' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '4px' }}>Tốc Độ Nói Trung Bình</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#22d3ee' }}>{avgWpm} WPM</div>
          </div>

          <div className="glass-card" style={{ padding: '16px', textAlign: 'center' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '4px' }}>Trạng Thái Bài Thi</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#34d399' }}>COMPLETED</div>
          </div>
        </div>

      </div>

      <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <MessageSquare size={20} color="#6366f1" /> Chi Tiết Câu Trả Lời & Bản Thu Âm
      </h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '40px' }}>
        {session.answers?.map((ans, idx) => (
          <div key={ans.id || idx} className="glass-card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <span className="badge badge-indigo" style={{ marginRight: '8px' }}>Câu #{ans.question_order}</span>
                <span style={{ fontWeight: 700, fontSize: '1rem', color: '#f8fafc' }}>
                  {ans.question_details?.topic_name} ({ans.question_details?.question_type})
                </span>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <span className="badge badge-cyan">{ans.wpm || 0} WPM</span>
                <span className="badge badge-emerald">{ans.duration_seconds || 0}s</span>
              </div>
            </div>

            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', marginBottom: '16px', lineHeight: 1.5, background: 'rgba(15, 23, 42, 0.4)', padding: '12px', borderRadius: '8px' }}>
              <b>Nội dung câu hỏi:</b> {ans.question_details?.question_text}
            </p>

            {ans.audio_file && (
              <div style={{ marginBottom: '16px' }}>
                <audio src={ans.audio_file.startsWith('http') ? ans.audio_file : `http://127.0.0.1:8000${ans.audio_file}`} controls style={{ width: '100%' }} />
              </div>
            )}

            {ans.transcript && (
              <div style={{ marginBottom: '12px', fontSize: '0.9rem' }}>
                <div style={{ fontWeight: 600, color: '#818cf8', marginBottom: '4px' }}>Bản ghi âm bài nói:</div>
                <div style={{ color: '#f8fafc', fontStyle: 'italic' }}>"{ans.transcript}"</div>
              </div>
            )}

            {ans.ai_feedback?.feedback_notes && ans.ai_feedback.feedback_notes.length > 0 && (
              <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: '12px 16px', borderRadius: '8px', borderLeft: '3px solid #6366f1' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#818cf8', marginBottom: '4px' }}>Gợi ý cải thiện từ AI:</div>
                {ans.ai_feedback.feedback_notes.map((note, nIdx) => (
                  <div key={nIdx} style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>• {note}</div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={{ textAlign: 'center', display: 'flex', justifyContent: 'center', gap: '16px' }}>
        <button className="btn btn-secondary" onClick={onViewHistory}>
          Xem Lịch Sử Thi
        </button>
        <button className="btn btn-primary" onClick={onRestart}>
          <RotateCcw size={16} /> Làm Đề Thi Khác
        </button>
      </div>

    </div>
  );
};
