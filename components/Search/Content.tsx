import { DialogContent, DialogHeader } from '@/components/ui/dialog';
import { FC } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import SearchBar from './components/SearchBar';
import { SearchProvider } from './context';
import Home from './routes/Home';
import Perps from './routes/Perps';
import Pools from './routes/Pools';
import SearchResultAll from './routes/SearchResultAll';
import SearchResultVault from './routes/SearchResultPerps';
import SearchResultPools from './routes/SearchResultPools';
import SearchResultSpots from './routes/SearchResultSpots';
import Spots from './routes/Spots';
import SearchResultPerps from './routes/SearchResultVault';
import KeyboardShortcutBadge from '@/components/KeyboardShortcutBadge';
import SearchResultStocks from './routes/SearchResultStocks';
import SearchResultCommodities from './routes/SearchResultCommodities';
import SearchResultForex from './routes/SearchResultForex';

const Content: FC<{
  onClose: () => void;
  isOpen: boolean;
}> = ({ onClose, isOpen }) => {
  return (
    <MemoryRouter key={isOpen ? 'open' : 'closed'}>
      <SearchProvider onClose={onClose} isOpen={isOpen}>
        <DialogContent
          id="search-dialog-content"
          className="bg-white-100-gradient border-white-200 flex h-[100%]! w-screen! max-w-none! flex-col gap-0 overflow-hidden border p-0 backdrop-blur-[50px] md:h-[80vh]! md:max-h-[820px]! md:w-[calc(100%-32px)]! lg:max-w-[1024px]!"
        >
          <DialogHeader className="border-white-200 flex border-b">
            <SearchBar />
          </DialogHeader>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/trending/tokens" element={<Spots />} />
            <Route path="/trending/pools" element={<Pools />} />
            <Route path="/trending/perps" element={<Perps />} />
            <Route path="/search/all" element={<SearchResultAll />} />
            <Route path="/search/tokens" element={<SearchResultSpots />} />
            <Route path="/search/pools" element={<SearchResultPools />} />
            <Route path="/search/perps" element={<SearchResultPerps />} />
            <Route path="/search/vaults" element={<SearchResultVault />} />
            <Route path="/search/stocks" element={<SearchResultStocks />} />
            <Route
              path="/search/commodities"
              element={<SearchResultCommodities />}
            />
            <Route path="/search/forex" element={<SearchResultForex />} />
          </Routes>
          <div className="border-white-200 mt-auto hidden flex-shrink-0 items-center gap-4 border-t px-4 py-3 md:flex">
            <div className="flex items-center gap-1">
              <KeyboardShortcutBadge shortcutKey="NAVIGATE_UP" />
              <KeyboardShortcutBadge shortcutKey="NAVIGATE_DOWN" showLabel />
            </div>
            <div className="flex items-center gap-1">
              <KeyboardShortcutBadge shortcutKey="SWITCH_TAB_LEFT" />
              <KeyboardShortcutBadge shortcutKey="SWITCH_TAB_RIGHT" showLabel />
            </div>
            <KeyboardShortcutBadge shortcutKey="SELECT" showLabel />
            <KeyboardShortcutBadge
              shortcutKey="WATCHLIST"
              showLabel
              iconClassName="scale-135 ml-1"
            />
          </div>
        </DialogContent>
      </SearchProvider>
    </MemoryRouter>
  );
};

export default Content;
