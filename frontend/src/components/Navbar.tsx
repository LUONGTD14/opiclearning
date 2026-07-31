import React from 'react';
import { Mic, BookOpen, Layers, Award, Sparkles } from 'lucide-react';

interface NavbarProps {
  activeTab: 'home' | 'survey' | 'exam' | 'history';
  setActiveTab: (tab: 'home' | 'survey' | 'exam' | 'history') => void;
  selectedLevel: string;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, selectedLevel }) => {
  return (
    <nav className="glass-card" style={{ margin: '16px auto', maxWidth: '1280px', padding: '12px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        
        {/* Brand Logo */}
        <div 
          onClick={() => setActiveTab('home')}
          style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
        >
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px rgba(99, 102, 241, 0.5)'
          }}>
            <Mic size={22} color="#fff" />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
              OPIc<span style={{ color: '#06b6d4' }}>Sim</span>
            </h1>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Mô Phỏng Bài Thi Nói OPIc chuẩn ACTFL</p>
          </div>
        </div>

        {/* Navigation items */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            className={`btn ${activeTab === 'home' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('home')}
            style={{ fontSize: '0.85rem', padding: '8px 16px' }}
          >
            <BookOpen size={16} /> Trang Chủ
          </button>
          
          <button
            className={`btn ${activeTab === 'survey' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('survey')}
            style={{ fontSize: '0.85rem', padding: '8px 16px' }}
          >
            <Layers size={16} /> Chọn Đề & Survey
          </button>

          <button
            className={`btn ${activeTab === 'history' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('history')}
            style={{ fontSize: '0.85rem', padding: '8px 16px' }}
          >
            <Award size={16} /> Lịch Sử Thi
          </button>
        </div>

        {/* Active Target Level Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="badge badge-indigo" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Sparkles size={12} /> Target: {selectedLevel}
          </span>
        </div>

      </div>
    </nav>
  );
};
