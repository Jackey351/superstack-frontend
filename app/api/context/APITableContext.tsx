import { createContext, FC } from 'react';
import { useAPITable } from '../components/useAPITable';
import {
  defaultAPIContext,
  APITableColumn,
  IAPITableColumnContext,
} from './types';

export const APITableContext =
  createContext<IAPITableColumnContext>(defaultAPIContext);

export const APITableProvider: FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { APIColumns, APIData, APILoading, APIError, APIRefetch } =
    useAPITable();

  const columns: APITableColumn[] = APIColumns;
  const data: unknown[] = APIData;
  const loading = APILoading;
  const error = APIError;
  const refetch = APIRefetch;

  return (
    <APITableContext.Provider
      value={{
        columns,
        data,
        loading,
        error,
        refetch,
      }}
    >
      {children}
    </APITableContext.Provider>
  );
};
