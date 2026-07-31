import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Layers, Check, Play, ArrowLeft, Loader2, Sparkles } from 'lucide-react';

interface SurveyPageProps {
  initialLevel: string;
  onExamCreated: (sessionId: string) => void;
  onBackHome: () => void;
}

export const SurveyPage: React.FC<SurveyPageProps> = ({ initialLevel, onExamCreated, onBackHome }) => {
  const [targetLevel, setTargetLevel] = useState<string>(initialLevel);
  const [surveyTopics, setSurveyTopics] = useState<string[]>([]);
  const [selectedTopics, setSelectedTopics] = useState<string[]>(['Work', 'Housing', 'Movies', 'Music', 'Parks']);
  const [loading, setLoading] = useState<boolean>(true);
  const [generating, setGenerating] = useState<boolean>(false);

  useEffect(() => {
    async function loadTopics() {
      setLoading(true);
      try {
        const data = await api.getSurveyTopics(targetLevel);
        setSurveyTopics(data.survey_topics);
      } catch (err) {
        console.error('Error loading survey topics:', err);
      } finally {
        setLoading(false);
      }
    }
    loadTopics();
  }, [targetLevel]);

  const toggleTopic = (topic: string) => {
    if (selectedTopics.includes(topic)) {
      setSelectedTopics(selectedTopics.filter((t) => t !== topic));
    } else {
      setSelectedTopics([...selectedTopics, topic]);
    }
  };

  const handleStartExam = async () => {
    setGenerating(true);
    try {
      const response = await api.generateExam(targetLevel, selectedTopics);
      onExamCreated(response.session_id);
    } catch (err) {
      console.error('Error generating exam:', err);
      alert('Không thể tạo đề thi. Vui lòng kiểm tra kết nối Backend Django.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '24px 16px' }}>
      
      {/* Header Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
        <button className="btn btn-secondary" onClick={onBackHome}>
          <ArrowLeft size={16} /> Quay Về Trang Chủ
        </button>
        <span className="badge badge-indigo">Khảo Sát Cá Nhân & Lựa Chọn Đề Thi</span>
      </div>

      {/* Step 1: Choose Target Level */}
      <div className="glass-card" style={{ padding: '28px', marginBottom: '32px' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={20} color="#6366f1" /> Bước 1: Chọn Cấp Độ Mục Tiêu (Target Level)
        </h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div 
            onClick={() => setTargetLevel('IL-IM')}
            style={{
              padding: '20px',
              borderRadius: '12px',
              border: `2px solid ${targetLevel === 'IL-IM' ? '#06b6d4' : 'var(--border-color)'}`,
              background: targetLevel === 'IL-IM' ? 'rgba(6, 182, 212, 0.1)' : 'rgba(255, 255, 255, 0.02)',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: targetLevel === 'IL-IM' ? '#06b6d4' : 'var(--text-main)' }}>
              Cấp Độ IL - IM
            </h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              12 Câu Hỏi | Combo-3 & Role-Plays Q11-13
            </p>
          </div>

          <div 
            onClick={() => setTargetLevel('IH-AL')}
            style={{
              padding: '20px',
              borderRadius: '12px',
              border: `2px solid ${targetLevel === 'IH-AL' ? '#6366f1' : 'var(--border-color)'}`,
              background: targetLevel === 'IH-AL' ? 'rgba(99, 102, 241, 0.1)' : 'rgba(255, 255, 255, 0.02)',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: targetLevel === 'IH-AL' ? '#818cf8' : 'var(--text-main)' }}>
              Cấp Độ IH - AL
            </h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              15 Câu Hỏi | Combo-3 + Combo-2 Nâng Cao (Q14-15)
            </p>
          </div>
        </div>
      </div>

      {/* Step 2: Background Survey Selections */}
      <div className="glass-card" style={{ padding: '28px', marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Layers size={20} color="#06b6d4" /> Bước 2: Khảo Sát Cá Nhân (Background Survey)
          </h3>
          <span className="badge badge-cyan">Đã chọn: {selectedTopics.length} chủ đề</span>
        </div>

        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '24px' }}>
          Hệ thống OPIc thực tế dựa trên bài khảo sát cá nhân của bạn để ghép các chủ đề hỏi phù hợp. Hãy tích chọn các chủ đề bạn quen thuộc:
        </p>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            <Loader2 className="animate-spin" size={28} style={{ margin: '0 auto 8px auto' }} />
            Đang tải danh sách chủ đề khảo sát từ MySQL...
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '12px' }}>
            {surveyTopics.map((topic) => {
              const isSelected = selectedTopics.includes(topic);
              return (
                <div
                  key={topic}
                  onClick={() => toggleTopic(topic)}
                  style={{
                    padding: '14px 16px',
                    borderRadius: '10px',
                    border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--border-color)'}`,
                    background: isSelected ? 'rgba(99, 102, 241, 0.25)' : 'rgba(255, 255, 255, 0.03)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontWeight: isSelected ? 700 : 500,
                    fontSize: '0.9rem',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <span>{topic}</span>
                  {isSelected && <Check size={16} color="#818cf8" />}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Start Button */}
      <div style={{ textAlign: 'center' }}>
        <button
          className="btn btn-primary pulse-animation"
          onClick={handleStartExam}
          disabled={generating}
          style={{ padding: '16px 40px', fontSize: '1.1rem' }}
        >
          {generating ? (
            <>
              <Loader2 size={20} className="animate-spin" /> Đang Tạo Đề Thi OPIc Từ MySQL...
            </>
          ) : (
            <>
              <Play size={20} /> Khởi Tạo & Bắt Đầu Bài Thi OPIc
            </>
          )}
        </button>
      </div>

    </div>
  );
};
