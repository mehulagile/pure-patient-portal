import {
  MutationFunction,
  MutationKey,
  UseMutationOptions,
  UseMutationResult,
  UseQueryOptions,
  UseQueryResult,
  useMutation,
  useQuery
} from '@tanstack/react-query';

export type UnwrapPromise<T> = T extends Promise<infer R> ? R : T;
export type UseApiQueryOptions<TData, TError = Error> = Omit<
  UseQueryOptions<TData, TError, TData, readonly any[]>,
  "queryKey" | "queryFn"
>;

export function useApiQuery<TFn extends (...args: any[]) => Promise<any>>(
  queryKey: any[],
  queryFn: TFn,
  queryOptions?: UseApiQueryOptions<UnwrapPromise<ReturnType<TFn>>>
): UseQueryResult<UnwrapPromise<ReturnType<TFn>>> {
  return useQuery<UnwrapPromise<ReturnType<TFn>>>({
    queryKey,
    queryFn,
    ...(queryOptions as any),
  });
}

interface MutationConfig<T, P> {
  mutationKey?: MutationKey;
  mutationFn: MutationFunction<T, P>;
  mutationOptions?: Omit<UseMutationOptions<T, any, P>, 'mutationKey' | 'mutationFn'>;
}

type MutationResult<T, P> = UseMutationResult<T, any, P>;

export const useApiMutation = <T, P>({
  mutationKey,
  mutationFn,
  mutationOptions
}: MutationConfig<T, P>): MutationResult<T, P> => {
  return useMutation<T, any, P>({
    mutationKey,
    mutationFn,
    ...mutationOptions
  });
};
