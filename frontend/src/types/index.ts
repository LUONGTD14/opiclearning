export interface TargetLevel {
  id: number;
  code: string;
  name: string;
  description: string;
}

export interface Topic {
  id: number;
  target_level: number;
  target_level_code: string;
  category: 'Survey' | 'Random' | 'General';
  part_num: number;
  chapter_num: number;
  name: string;
}

export interface Question {
  id: number;
  topic: number;
  topic_name: string;
  category: string;
  target_level: string;
  question_number: number;
  question_type: 'Combo-3' | 'Combo-2' | 'Role-plays' | 'General';
  question_text: string;
  q_position_num?: number;
  combo_num?: number;
}

export interface ExamAnswer {
  id: number;
  question: number;
  question_order: number;
  question_details: Question;
  audio_file?: string;
  transcript: string;
  duration_seconds: number;
  word_count: number;
  wpm: number;
  ai_feedback: {
    fluency_score: number;
    word_count: number;
    wpm: number;
    speech_duration: number;
    feedback_notes: string[];
    grammatical_tips: string[];
  };
  created_at: string;
}

export interface ExamSession {
  session_id: string;
  target_level: string;
  survey_selections: string[];
  status: 'IN_PROGRESS' | 'COMPLETED';
  created_at: string;
  completed_at?: string;
  estimated_score?: string;
  answers: ExamAnswer[];
}

export interface GenerateExamResponse {
  session_id: string;
  target_level: string;
  total_questions: number;
  questions: Question[];
}
