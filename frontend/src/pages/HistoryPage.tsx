import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { ExamSession } from '../types';
import { Award, Calendar, Loader2, Play } from 'lucide-react';

interface HistoryPageProps {
  onSelectSession: (session: ExamSession) => void;
  onNewExam: () => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({ onSelectSession, onNewExam }) => {
  const [sessions, setSessions] = useState<ExamSession[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadHistory() {
      try {
        const data = await api.getExamHistory();
        setSessions(data);
      } catch (err) {
        console.error('Error loading history:', err);
      } finally {
        setLoading(false);
      }
    }
    loadHistory();
  }, []);

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '24px 16px' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Lịch Sử Luyện Thi OPIc</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Theo dõi kết quả & dự đoán điểm số qua các lần thi</p>
        </div>
        <button className="btn btn-primary" onClick={onNewExam}>
          <Play size={16} /> Bắt Đầu Bài Thi Mới
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
          <Loader2 size={32} className="animate-spin" style={{ margin: '0 auto 8px auto' }} />
          Đang truy vấn dữ liệu từ MySQL Database...
        </div>
      ) : sessions.length === 0 ? (
        <div className="glass-card" style={{ padding: '48px', textAlign: 'center' }}>
          <Award size={48} color="#64748b" style={{ margin: '0 auto 16px auto' }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>Chưa Có Lịch Sử Bài Thi</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>Bạn chưa thực hiện bài thi OPIc nào. Hãy bấm bắt đầu bài thi để trải nghiệm!</p>
          <button className="btn btn-primary" onClick={onNewExam}>
            Vào Khảo Sát & Bắt Đầu Thi
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {sessions.map((sess) => (
            <div
              key={sess.session_id}
              className="glass-card"
              onClick={() => onSelectSession(sess)}
              style={{
                padding: '20px 24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                flexWrap: 'wrap',
                gap: '16px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: 'rgba(99, 102, 241, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Award size={24} color="#818cf8" />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem', color: '#f8fafc' }}>
                    Session #{sess.session_id.slice(0, 8)}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                    <Calendar size={14} /> {new Date(sess.created_at).toLocaleString('vi-VN')}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <span className="badge badge-cyan">Level: {sess.target_level}</span>
                <span className="badge badge-indigo">{sess.answers?.length || 0} Answers</span>
                <span className="badge badge-emerald" style={{ fontSize: '0.9rem', padding: '6px 16px' }}>
                  Score: {sess.estimated_score || 'IM2'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
