import React from 'react';
import { Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer style={{
      textAlign: 'center',
      padding: '24px 16px',
      color: 'var(--text-dim)',
      fontSize: '0.85rem',
      marginTop: '60px',
      borderTop: '1px solid var(--border-color)'
    }}>
      <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
        Hệ thống mô phỏng thi OPIc thực tế bằng AI & Django REST + React TypeScript <Heart size={14} color="#f43f5e" fill="#f43f5e" />
      </p>
      <p style={{ marginTop: '4px', fontSize: '0.75rem' }}>
        Database 403+ câu hỏi phân loại chuẩn cấp độ IL-IM & IH-AL từ bộ đề thi thực tế.
      </p>
    </footer>
  );
};
