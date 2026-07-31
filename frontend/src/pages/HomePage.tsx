import React from 'react';
import { Mic, ShieldCheck, Zap, Award, ArrowRight, CheckCircle2 } from 'lucide-react';

interface HomePageProps {
  onStartExam: (level: string) => void;
  onNavigateSurvey: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onStartExam, onNavigateSurvey }) => {
  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '24px 16px' }}>
      
      {/* Hero Section */}
      <div className="glass-card" style={{ padding: '48px 36px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          width: '200px',
          height: '200px',
          borderRadius: '50%',
          background: 'rgba(99, 102, 241, 0.2)',
          filter: 'blur(50px)'
        }} />

        <span className="badge badge-cyan" style={{ marginBottom: '16px' }}>
          <Zap size={14} /> Chế Độ Mô Phỏng Thi Chuẩn OPIc ACTFL
        </span>

        <h1 style={{ fontSize: '2.8rem', fontWeight: 800, lineHeight: 1.2, marginBottom: '16px' }}>
          Luyện Thi Nói <span style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>OPIc Chuẩn Thực Tế</span> Với AI
        </h1>

        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', maxWidth: '750px', margin: '0 auto 32px auto', lineHeight: 1.6 }}>
          Hệ thống tích hợp ngân hàng <b>403+ câu hỏi</b> phân loại chi tiết theo đúng cấu trúc bài thi OPIc thực tế. Giám khảo ảo Ava sẽ đưa ra câu hỏi, đếm thời gian và tự động phân tích tốc độ nói (WPM), tính lưu khoát và dự đoán điểm số.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <button className="btn btn-primary pulse-animation" onClick={onNavigateSurvey} style={{ padding: '14px 32px', fontSize: '1.05rem' }}>
            <Mic size={20} /> Làm Khảo Sát & Vào Phòng Thi <ArrowRight size={18} />
          </button>
        </div>
      </div>

      {/* Target Level Cards */}
      <h2 style={{ fontSize: '1.6rem', fontWeight: 700, margin: '48px 0 24px 0', textAlign: 'center' }}>
        Chọn Mục Tiêu Điểm Số Dành Cho Bạn
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        
        {/* Card 1: IL-IM */}
        <div className="glass-card" style={{ padding: '32px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <span className="badge badge-cyan">Intermediate Low - Mid</span>
              <Award size={24} color="#06b6d4" />
            </div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '12px' }}>Level IL - IM</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '20px', lineHeight: 1.5 }}>
              Mục tiêu điểm số dành cho người muốn đạt mốc Intermediate. Cấu trúc bài thi gồm 12 câu hỏi tập trung vào mô tả, thói quen và trải nghiệm quá khứ.
            </p>

            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
              <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                <CheckCircle2 size={16} color="#10b981" /> 152 câu hỏi chọn lọc chuẩn hóa
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                <CheckCircle2 size={16} color="#10b981" /> Combo-3 chủ đề Survey & Random
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                <CheckCircle2 size={16} color="#10b981" /> Tình huống đóng vai Role-Play (Q11-13)
              </li>
            </ul>
          </div>

          <button className="btn btn-secondary" onClick={() => onStartExam('IL-IM')} style={{ width: '100%' }}>
            Vào Thi Ngay (IL-IM) <ArrowRight size={16} />
          </button>
        </div>

        {/* Card 2: IH-AL */}
        <div className="glass-card" style={{ padding: '32px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderColor: 'rgba(99, 102, 241, 0.4)' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <span className="badge badge-indigo">Intermediate High - Advanced Low</span>
              <ShieldCheck size={24} color="#818cf8" />
            </div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '12px' }}>Level IH - AL</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '20px', lineHeight: 1.5 }}>
              Mục tiêu điểm số cao nhất OPIc. Cấu trúc bài thi gồm 15 câu hỏi có thêm bộ <b>Combo-2 nâng cao</b> (so sánh quá khứ/hiện tại & phân tích xu hướng xã hội).
            </p>

            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
              <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                <CheckCircle2 size={16} color="#818cf8" /> 251 câu hỏi nâng cao độc quyền
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                <CheckCircle2 size={16} color="#818cf8" /> Combo-2 So sánh & Xu hướng (Q14-15)
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                <CheckCircle2 size={16} color="#818cf8" /> 44 Chủ đề phong phú bao quát thực tế
              </li>
            </ul>
          </div>

          <button className="btn btn-primary" onClick={() => onStartExam('IH-AL')} style={{ width: '100%' }}>
            Vào Thi Ngay (IH-AL) <ArrowRight size={16} />
          </button>
        </div>

      </div>

    </div>
  );
};
