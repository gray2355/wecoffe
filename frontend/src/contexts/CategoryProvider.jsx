import { useQuery } from '@tanstack/react-query';
import { CategoryContext } from './CategoryContext.js';
import apiClient, { getListData } from '../utils/apiClient';

export function CategoryProvider({ children }) {
  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: async () => getListData(await apiClient.get('/categories')),
    staleTime: 60 * 1000,
  });

  return (
    <CategoryContext.Provider value={categoriesQuery}>
      {children}
    </CategoryContext.Provider>
  );
}
