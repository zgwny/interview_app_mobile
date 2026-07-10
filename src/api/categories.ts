import client from './client';

export interface Category {
  _id:   string;
  name:  string;
  label: string;
  color: string;
  sort:  number;
}

export const listCategories = () =>
  client.get<{ categories: Category[] }>('/api/categories');
