"use client";

import { Table, type TableProps, Pagination } from "antd";
import { cn } from "@/utils/cn";

export interface DataTableProps<T extends object>
  extends Omit<TableProps<T>, "pagination"> {
  total?: number;
  page?: number;
  pageSize?: number;
  onPageChange?: (page: number, pageSize: number) => void;
  showPagination?: boolean;
  wrapperClassName?: string;
  emptyText?: string;
}

export function DataTable<T extends object>({
  columns,
  dataSource,
  loading,
  total = 0,
  page = 1,
  pageSize = 10,
  onPageChange,
  showPagination = true,
  rowKey = "id",
  wrapperClassName,
  emptyText = "Məlumat tapılmadı",
  ...restTableProps
}: DataTableProps<T>) {
  const fromRecord = total > 0 ? (page - 1) * pageSize + 1 : 0;
  const toRecord = Math.min(page * pageSize, total);

  return (
    <div
      className={cn(
        "rounded-xl border border-gray-200 bg-white overflow-hidden shadow-xs",
        wrapperClassName,
      )}
    >
      <div className="overflow-x-auto">
        <Table<T>
          columns={columns}
          dataSource={dataSource}
          loading={loading}
          rowKey={rowKey}
          pagination={false}
          locale={{ emptyText }}
          {...restTableProps}
        />
      </div>

      {showPagination && total > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-gray-100 bg-gray-50/50">
          <div className="text-xs text-gray-500 font-medium">
            Toplam <span className="text-gray-900 font-semibold">{total}</span> nəticədən{" "}
            <span className="text-gray-900 font-semibold">{fromRecord}</span> -{" "}
            <span className="text-gray-900 font-semibold">{toRecord}</span> arası göstərilir
          </div>

          <div className="flex items-center">
            <Pagination
              current={page}
              pageSize={pageSize}
              total={total}
              onChange={onPageChange}
              showSizeChanger
              pageSizeOptions={["10", "20", "50", "100"]}
              size="small"
              className="h-8 flex items-center"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default DataTable;
