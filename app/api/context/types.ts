export interface APITableColumn {
  header: React.ReactNode | (() => React.ReactNode);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  cell: (row: any) => React.ReactNode;
}

export interface IAPITableColumnContext {
  columns: APITableColumn[];
  data: unknown[];
  loading: boolean;
  error: string | Error | null;
  refetch: () => void;
}

export const defaultAPIContext: IAPITableColumnContext = {
  columns: [],
  data: [],
  loading: false,
  error: null,
  refetch: () => {},
};
