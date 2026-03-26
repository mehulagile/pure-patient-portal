import { ICommonPagination } from '@/utils/types.d';
import { LabResult } from '@/data/mockLabs';

export interface ILabResultsReq extends ICommonPagination {
  patientId?: number;
  page?: number;
  limit?: number;
  search?: string;
  start_date?: string;
  end_date?: string;
}

export type ILabResultsRes = LabResult[];
