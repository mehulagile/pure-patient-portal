export interface IApiSuccess<T> {
  data: T;
  message?: string;
}

export interface IApiError {
  message?: string;
  status: number;
}

export interface ICommonPagination {
  page?: number;
  limit?: number;
  search?: string;
  sort_order?: "ASC" | "DESC" | "";
  sort_by?: string;
  start_date?: string;
  end_date?: string;
}
