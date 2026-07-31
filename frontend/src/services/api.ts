import type { TargetLevel, ExamSession, GenerateExamResponse } from '../types';

const API_BASE_URL = '/api';

export const api = {
  async getLevels(): Promise<TargetLevel[]> {
    const res = await fetch(`${API_BASE_URL}/levels/`);
    if (!res.ok) throw new Error('Failed to fetch target levels');
    return res.json();
  },

  async getSurveyTopics(level: string): Promise<{ survey_topics: string[]; random_topics: string[] }> {
    const res = await fetch(`${API_BASE_URL}/survey-topics/?level=${level}`);
    if (!res.ok) throw new Error('Failed to fetch survey topics');
    return res.json();
  },

  async generateExam(targetLevel: string, surveyTopics: string[]): Promise<GenerateExamResponse> {
    const res = await fetch(`${API_BASE_URL}/exam/generate/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        target_level: targetLevel,
        survey_topics: surveyTopics,
      }),
    });
    if (!res.ok) throw new Error('Failed to generate exam session');
    return res.json();
  },

  async submitAnswer(sessionId: string, formData: FormData): Promise<any> {
    const res = await fetch(`${API_BASE_URL}/exam/${sessionId}/answer/`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) throw new Error('Failed to submit answer');
    return res.json();
  },

  async getExamDetail(sessionId: string): Promise<ExamSession> {
    const res = await fetch(`${API_BASE_URL}/exam/${sessionId}/`);
    if (!res.ok) throw new Error('Failed to fetch exam session details');
    return res.json();
  },

  async getExamHistory(): Promise<ExamSession[]> {
    const res = await fetch(`${API_BASE_URL}/history/`);
    if (!res.ok) throw new Error('Failed to fetch exam history');
    return res.json();
  },
};
