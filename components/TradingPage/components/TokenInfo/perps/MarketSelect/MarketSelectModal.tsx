import { useSelectedMarket } from '@/components/TradingPage/store/perps/useSelectedMarket';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import React, { FC, useState } from 'react';
import { useMarketSelectData } from './useMarketSelectData';
import { useMarketSelectTable } from './useMarketSelectTable';
import { useTranslations } from 'next-intl';

const MarketSelectModal: FC<{
  trigger: React.ReactNode;
}> = ({ trigger }) => {
  const t = useTranslations();
  const [isOpen, setIsOpen] = useState(false);
  const isMobile = useIsMobile();
  const { data, handleRowClick } = useMarketSelectData(setIsOpen);
  const { selectedMarket } = useSelectedMarket();
  const { columns } = useMarketSelectTable({
    selectable: true,
    showMarketName: true,
    isSuperstack: (row) =>
      (row as unknown as { marketName: string }).marketName === 'Superstack',
  });

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="bg-white-100-gradient border-white-200 flex h-full! w-full! max-w-full! flex-col gap-2 overflow-hidden border px-0 py-4 backdrop-blur-[50px] md:h-[80vh]! md:w-[1024px]! md:max-w-5xl">
        <DialogHeader className="pl-4 text-left md:pl-0">
          <DialogTitle className="px-3 text-base font-normal">
            {t('Select Markets')}
          </DialogTitle>
          <DialogDescription className="hidden">
            {t('select_market_subtitle')}
          </DialogDescription>
        </DialogHeader>
        <div className="relative h-full overflow-hidden">
          {isMobile ? (
            <div className="relative h-full w-full overflow-y-auto pb-10">
              {data.map((row, index) => (
                <div
                  className={cn(
                    'border-white-200 flex min-h-25 w-full flex-col items-center gap-2 overflow-hidden border-b px-3 py-3',
                    {
                      'bg-white-200': selectedMarket === row.marketName,
                    },
                  )}
                  key={index}
                  onClick={handleRowClick(row)}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    {(() => {
                      const col = columns.find(
                        (col) =>
                          !col.mobile?.hidden &&
                          col.mobile?.position === 'topLeft',
                      );
                      return col?.mobile?.render?.(row) ?? col?.cell(row);
                    })()}
                    {(() => {
                      const col = columns.find(
                        (col) =>
                          !col.mobile?.hidden &&
                          col.mobile?.position === 'topRight',
                      );
                      return col?.mobile?.render?.(row) ?? col?.cell(row);
                    })()}
                  </div>
                  <div className="flex w-full items-center justify-between gap-2 overflow-hidden">
                    <div className="flex flex-[1_1_auto] items-center justify-start gap-2 overflow-auto">
                      {columns
                        .filter(
                          (col) =>
                            !col.mobile?.hidden &&
                            col.mobile?.position === 'bottomLeft',
                        )
                        .map(
                          (col) => col.mobile?.render?.(row) ?? col.cell(row),
                        )}
                    </div>
                    <div className="">
                      {(() => {
                        const col = columns.find(
                          (col) =>
                            !col.mobile?.hidden &&
                            col.mobile?.position === 'bottomRight',
                        );
                        return col?.mobile?.render?.(row) ?? col?.cell(row);
                      })()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div
              className={cn(
                'h-full overflow-y-auto [&_div[data-slot="table-container"]]:mt-[-1px]',
              )}
            >
              <Table>
                <TableHeader className="sticky top-0 z-20 [&_tr]:border-none">
                  <TableRow className="hover:bg-transparent">
                    {columns.map((col, index) => {
                      return (
                        <TableHead
                          key={index}
                          className={cn('px-3 text-slate-500')}
                        >
                          <div
                            className={cn(
                              'flex items-center',
                              index === 0 ? 'justify-start' : 'justify-end',
                            )}
                          >
                            <span className="inline-flex whitespace-nowrap">
                              {typeof col.header === 'function'
                                ? col.header()
                                : col.header}
                            </span>
                          </div>
                        </TableHead>
                      );
                    })}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.length > 0 && (
                    <>
                      {data.map((row, index) => (
                        <TableRow
                          key={index}
                          className={cn(
                            'cursor-pointer border-none [&_div]:min-w-[unset]',
                            {
                              'bg-white-300': selectedMarket === row.marketName,
                            },
                          )}
                          onClick={handleRowClick(row)}
                        >
                          {columns.map((col, index) => (
                            <TableCell
                              key={index}
                              className={cn('h-15 p-0 px-3')}
                            >
                              {col.cell(row)}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default MarketSelectModal;
