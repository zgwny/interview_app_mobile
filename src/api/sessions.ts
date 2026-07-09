import client from './client';
import type { Question } from './questions';

export interface SessionFilter {
  category?:   string;
  difficulty?: string;
  tags?:       string[];
  count?:      number;
}

export interface Answer {
  question:   string;
  userAnswer: string;
  mastered:   boolean;
  timeSpent:  number;
}

export interface Session {
  _id:           string;
  user:          string;
  questions:     Question[];
  answers:       Answer[];
  filter:        SessionFilter;
  status:        'ongoing' | 'finished';
  masteredCount: number;
  totalCount:    number;
  finishedAt?:   string;
  createdAt:     string;
}

export interface SubmitAnswerDto {
  questionId: string;
  userAnswer?: string;
  mastered?:   boolean;
  timeSpent?:  number;
}

export const createSession = (filter: SessionFilter) =>
  client.post<{ session: Session }>('/api/sessions', filter);

export const getSession = (id: string) =>
  client.get<{ session: Session }>(`/api/sessions/${id}`);

export const submitAnswer = (sessionId: string, dto: SubmitAnswerDto) => {
  const { questionId, ...rest } = dto;
  return client.post<{ data: Session }>(`/api/sessions/${sessionId}/answers`, { questionId, ...rest });
};

export const finishSession = (id: string) =>
  client.post<{ session: Session }>(`/api/sessions/${id}/finish`);

export const listSessions = (params?: { page?: number; limit?: number; status?: string }) =>
  client.get<{ result: { items: Session[]; pagination: any } }>('/api/sessions/me', { params });
