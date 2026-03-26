import { UseApiQueryOptions, useApiQuery } from '@/services/masterHook';
import apiInstance from '@/services/apiInstance';
import { IApiSuccess } from '@/utils/types.d';
import { ILabResultsReq, ILabResultsRes } from './types';

const ApiEndPoints = {
  list: '/lab/lab-results-list',
};

export const labResultsQueryKey = {
  all: ['lab-results'],
  list: (args: ILabResultsReq) => [...labResultsQueryKey.all, args],
};

export const labResultsAPI = {
  getLabResultsList(params: ILabResultsReq): Promise<IApiSuccess<ILabResultsRes>> {
    return apiInstance.get(ApiEndPoints.list, {
      params,
    });
  },
};

export const labResultsHooks = {
  useLabResultsList: (
    args: ILabResultsReq,
    queryOptions?: UseApiQueryOptions<IApiSuccess<ILabResultsRes>>
  ) => {
    return useApiQuery(
      labResultsQueryKey.list(args),
      () => labResultsAPI.getLabResultsList(args),
      {
        ...queryOptions,
      }
    );
  },
};
