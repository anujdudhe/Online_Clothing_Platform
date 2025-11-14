import { useQuery, UseQueryOptions, UseQueryResult } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

type QueryKey = [string, ...any[]];

export function useApiQuery<TData = any>(
  queryKey: QueryKey,
  queryFn: () => Promise<AxiosResponse<TData>>,
  options?: Omit<UseQueryOptions<AxiosResponse<TData>, AxiosError, TData, QueryKey>, 'queryKey' | 'queryFn'>
): UseQueryResult<TData, AxiosError> {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return useQuery({
    queryKey,
    queryFn: async () => {
      try {
        const response = await queryFn();
        return response;
      } catch (error: any) {
        // Handle 401 Unauthorized
        if (error.response?.status === 401) {
          logout();
          navigate('/login', { replace: true });
        }
        throw error;
      }
    },
    select: (data) => data.data,
    retry: (failureCount, error) => {
      // Don't retry on 4xx errors except 401
      if (error.response?.status && error.response.status >= 400 && error.response.status < 500) {
        return false;
      }
      // Retry up to 3 times for other errors
      return failureCount < 3;
    },
    refetchOnWindowFocus: false,
    ...options,
  });
}
