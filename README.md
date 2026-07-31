# OPIc Exam Simulator (Web Mô Phỏng Bài Thi OPIc)

Hệ thống Web mô phỏng bài thi nói **OPIc (Oral Proficiency Interview - computer)** tích hợp ngân hàng câu hỏi từ tệp `List câu hỏi.xlsx`, kết nối Backend Django (DRF), Frontend React (TypeScript) và MySQL Database.

## 🛠️ Công Nghệ Sử Dụng

- **Backend:** Django 5, Django REST Framework, PyMySQL
- **Frontend:** React 18, Vite, TypeScript, Lucide Icons, Web Audio API
- **Database:** MySQL (`opiclearning_db`)
- **Dataset:** 403+ câu hỏi OPIc chuẩn hóa cho 2 trình độ (IL-IM và IH-AL)

## 🚀 Hướng Dẫn Chạy Dự Án

### 1. Cấu hình Backend (Django)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py import_questions
python manage.py runserver 8000
```

### 2. Cấu hình Frontend (React + TypeScript)

```bash
cd frontend
npm install
npm run dev
```

Truy cập hệ thống tại: `http://localhost:5173`
