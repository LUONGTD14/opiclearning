import React from 'react';
import { Mic, ShieldCheck, Zap, Award, ArrowRight, Sliders, Volume2 } from 'lucide-react';

interface HomePageProps {
  onNavigateSurvey: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigateSurvey }) => {
  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '24px 16px' }}>
      
      {/* Hero Section */}
      <div className="glass-card" style={{ padding: '56px 36px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          width: '240px',
          height: '240px',
          borderRadius: '50%',
          background: 'rgba(99, 102, 241, 0.2)',
          filter: 'blur(60px)'
        }} />

        <span className="badge badge-cyan" style={{ marginBottom: '20px' }}>
          <Zap size={14} /> Chế Độ Mô Phỏng Thi Chuẩn OPIc ACTFL
        </span>

        <h1 style={{ fontSize: '3rem', fontWeight: 800, lineHeight: 1.2, marginBottom: '20px' }}>
          Luyện Thi Nói <span style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>OPIc Chuẩn Thực Tế</span> Với AI
        </h1>

        <p style={{ color: 'var(--text-muted)', fontSize: '1.15rem', maxWidth: '780px', margin: '0 auto 36px auto', lineHeight: 1.6 }}>
          Hệ thống tích hợp ngân hàng <b>403+ câu hỏi</b> phân loại chi tiết theo đúng cấu trúc bài thi OPIc thực tế. Giám khảo ảo Ava sẽ đưa ra câu hỏi, đếm thời gian và tự động phân tích tốc độ nói (WPM), tính lưu khoát và phản hồi chi tiết.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <button className="btn btn-primary pulse-animation" onClick={onNavigateSurvey} style={{ padding: '16px 40px', fontSize: '1.1rem' }}>
            <Mic size={22} /> Bắt Đầu Khảo Sát & Vào Phòng Thi <ArrowRight size={20} />
          </button>
        </div>
      </div>

      {/* Feature Highlights Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginTop: '40px' }}>
        
        <div className="glass-card" style={{ padding: '28px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(99, 102, 241, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
            <Sliders size={24} color="#818cf8" />
          </div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>1. Khảo Sát Lý Lịch 5 Phần</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>
            Hoàn tất 5 phần Background Survey chi tiết (Slide 12-16 & Slide 36-38) giúp sinh bộ đề thi cá nhân hóa phù hợp với bạn.
          </p>
        </div>

        <div className="glass-card" style={{ padding: '28px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(6, 182, 212, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
            <Award size={24} color="#06b6d4" />
          </div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>2. Self-Assessment (6 Cấp Độ)</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>
            Tự chọn mốc năng lực từ Novice đến Advanced Mid/High để tự động thiết lập độ khó câu hỏi (12 câu IL-IM hoặc 15 câu IH-AL).
          </p>
        </div>

        <div className="glass-card" style={{ padding: '28px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
            <Volume2 size={24} color="#10b981" />
          </div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>3. Test Thiết Bị & Câu Hỏi Mẫu</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>
            Thử nghiệm tai nghe, thu âm micro 5s và thực hành câu hỏi thử nghiệm với đếm ngược 5s chuẩn phòng thi ACTFL.
          </p>
        </div>

        <div className="glass-card" style={{ padding: '28px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(244, 63, 94, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
            <ShieldCheck size={24} color="#f43f5e" />
          </div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>4. Giám Khảo Virtual Ava & WPM</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>
            Giám khảo Ava phát âm đọc câu hỏi, tự động đo đạc chỉ số tốc độ nói Words-Per-Minute và đánh giá kết quả tức thì.
          </p>
        </div>

      </div>

    </div>
  );
};
