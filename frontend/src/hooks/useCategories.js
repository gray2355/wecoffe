import { useContext } from 'react';
import { CategoryContext } from '../contexts/CategoryContext.js';

export function useCategories() {
  const context = useContext(CategoryContext);

  if (!context) {
    throw new Error('useCategories harus digunakan di dalam CategoryProvider.');
  }

  return context;
}
