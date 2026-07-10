import client from './client';

export const CATEGORIES = ['javascript','typescript','css','html','react','vue','node','network','algorithm','sql','devops','other'] as const;
export const DIFFICULTIES = ['easy','medium','hard'] as const;
export type Category   = typeof CATEGORIES[number];
export type Difficulty = typeof DIFFICULTIES[number];

export interface Question {
  _id:           string;
  title:         string;
  content:       string;
  answer:        string;
  category:      Category;
  difficulty:    Difficulty;
  tags:          string[];
  viewCount:     number;
  favoriteCount: number;
  createdBy:     { _id: string; username: string };
  createdAt:     string;
}

export interface QuestionListParams {
  page?:       number;
  limit?:      number;
  category?:   Category;
  difficulty?: Difficulty;
  keyword?:    string;
  sort?:       'createdAt' | 'viewCount' | 'favoriteCount';
}

export interface Pagination { page: number; limit: number; total: number; pages: number; }

export const listQuestions = (params?: QuestionListParams) =>
  client.get<{ result: { items: Question[]; pagination: Pagination } }>(
    '/api/questions', { params }
  );

export const getQuestion = (id: string) =>
  client.get<{ data: Question }>(`/api/questions/${id}`);

export const toggleFavorite = (id: string) =>
  client.post<{ result: { favorited: boolean } }>(`/api/questions/${id}/favorite`);

export const getFavorites = (params?: { page?: number; limit?: number }) =>
  client.get<{ items: Question[] }>('/api/sessions/favorites', { params });
