'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { TradingTablesColumn, TradingTablesTabs } from '../context/types';
import { TradingTableInner } from './TradingTableInner';
import { useTranslations } from 'next-intl';
import { KEYBOARD_SHORTCUTS, matchesShortcut } from '@/lib/keyboard-shortcuts';
import KeyboardShortcutBadge from '@/components/KeyboardShortcutBadge';

const ITEMS_PER_PAGE = 14;

export const ViewAllModal = ({
  isOpen,
  onOpenChange,
  data,
  columns,
  activeTab,
  loading,
  error,
  tableHeaderClassName,
  onExport,
  renderTabContent,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  data: unknown[];
  columns: TradingTablesColumn[];
  activeTab: TradingTablesTabs;
  loading: boolean;
  error: string | Error | null;
  tableHeaderClassName?: string;
  onExport: () => void;
  renderTabContent?: (tab: string) => string;
}) => {
  const t = useTranslations();
  const [currentPage, setCurrentPage] = useState(1);
  const paginationData = useMemo(() => {
    const totalItems = data.length;
    const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    const currentData = data.slice(startIndex, endIndex);

    return {
      currentData,
      totalPages,
      totalItems,
      startIndex,
      endIndex: Math.min(endIndex, totalItems),
    };
  }, [data, currentPage]);

  useEffect(() => {
    if (isOpen) {
      setCurrentPage(1);
    }
  }, [isOpen]);

  const handleClose = useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  const handlePrevPage = useCallback(() => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  }, []);

  const handleNextPage = useCallback(() => {
    setCurrentPage((prev) => Math.min(paginationData.totalPages, prev + 1));
  }, [paginationData.totalPages]);

  // Keyboard shortcuts
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (matchesShortcut(event, KEYBOARD_SHORTCUTS.CLOSE)) {
        event.preventDefault();
        handleClose();
      } else if (matchesShortcut(event, KEYBOARD_SHORTCUTS.SWITCH_TAB_LEFT)) {
        event.preventDefault();
        handlePrevPage();
      } else if (matchesShortcut(event, KEYBOARD_SHORTCUTS.SWITCH_TAB_RIGHT)) {
        event.preventDefault();
        handleNextPage();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleClose, handlePrevPage, handleNextPage]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        hideCloseButton
        id="search-dialog-content"
        className="bg-white-100-gradient border-white-200 flex h-[100%]! w-screen! max-w-none! flex-col gap-0 border p-0 backdrop-blur-[50px] md:h-[80vh]! md:max-h-[700px]! md:w-[1024px]!"
      >
        <DialogHeader className="border-white-200 flex h-12 flex-shrink-0 px-5">
          <div className="flex h-full w-full items-center justify-between">
            <DialogTitle className="text-base font-normal text-slate-50">
              {renderTabContent ? renderTabContent(activeTab) : t(activeTab)}
            </DialogTitle>

            <div className="flex items-center gap-2">
              <Button
                variant="blue"
                className="h-6 px-2 text-xs"
                onClick={onExport}
              >
                {t('Export_as_CSV')}
              </Button>
              {paginationData.totalPages > 1 && (
                <div className="flex items-center gap-0 rounded-md px-2 py-1">
                  <button
                    onClick={handlePrevPage}
                    disabled={currentPage === 1}
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/4 transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ChevronLeft size={16} className="text-slate-300" />
                  </button>

                  <span className="px-2 text-sm text-slate-300">
                    {currentPage} of {paginationData.totalPages}
                  </span>

                  <button
                    onClick={handleNextPage}
                    disabled={currentPage === paginationData.totalPages}
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/4 transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ChevronRight size={16} className="text-slate-300" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto">
          <div className="relative h-full">
            <TradingTableInner
              data={paginationData.currentData}
              columns={columns}
              loading={loading}
              error={error}
              tableHeaderClassName={tableHeaderClassName}
              isViewAllModal={true}
            />
          </div>
        </div>
        <div className="border-white-200 hidden h-10 flex-shrink-0 items-center justify-end gap-4 border-t px-5 md:flex">
          {paginationData.totalPages > 1 && (
            <div className="flex items-center gap-1">
              <KeyboardShortcutBadge shortcutKey="SWITCH_TAB_LEFT" />
              <KeyboardShortcutBadge
                shortcutKey="SWITCH_TAB_RIGHT"
                showLabel
                label="Page"
              />
            </div>
          )}
          <KeyboardShortcutBadge shortcutKey="CLOSE" showLabel />
        </div>
      </DialogContent>
    </Dialog>
  );
};
