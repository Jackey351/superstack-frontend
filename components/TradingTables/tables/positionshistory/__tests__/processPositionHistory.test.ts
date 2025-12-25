import { describe, expect, it } from 'vitest';
import { TokenChain } from '@/services/OrderService/types';
import { FillData, processPositionHistory } from '../processPositionHistory';

describe('processPositionHistory', () => {
  describe('opening position', () => {
    it('should not return any closed positions when only opening a long position', () => {
      const fills: FillData[] = [
        {
          coin: 'BTC',
          displayName: 'BTC',
          px: '119240.0',
          sz: '0.00035',
          side: 'B',
          time: 1753378752980,
          startPosition: '0.0',
          dir: 'Open Long',
          closedPnl: '0.0',
        },
      ];

      const result = processPositionHistory(fills);

      expect(result).toHaveLength(0);
    });

    it('should not return any closed positions when only opening a short position', () => {
      const fills: FillData[] = [
        {
          coin: 'ETH',
          displayName: 'ETH',
          px: '3500.0',
          sz: '1.0',
          side: 'A',
          time: 1753378752980,
          startPosition: '0.0',
          dir: 'Open Short',
          closedPnl: '0.0',
        },
      ];

      const result = processPositionHistory(fills);

      expect(result).toHaveLength(0);
    });
  });

  describe('closing position', () => {
    it('should return a closed long position when fully closed', () => {
      const fills: FillData[] = [
        {
          coin: 'BTC',
          displayName: 'Bitcoin',
          px: '100000.0',
          sz: '0.001',
          side: 'B',
          time: 1753378752000,
          startPosition: '0.0',
          dir: 'Open Long',
          closedPnl: '0.0',
        },
        {
          coin: 'BTC',
          displayName: 'Bitcoin',
          px: '105000.0',
          sz: '0.001',
          side: 'A',
          time: 1753378853000,
          startPosition: '0.001',
          dir: 'Close Long',
          closedPnl: '5.0',
        },
      ];

      const result = processPositionHistory(fills);

      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        symbol: 'BTC',
        displayName: 'Bitcoin',
        chain: TokenChain.HyperPerps,
        isLong: true,
        openedAt: 1753378752,
        closedAt: 1753378853,
        sizeInNative: 0.001,
        sizeInUsd: 100,
        entryPriceInUsd: 100000,
        exitPriceInUsd: 105000,
        pnlInUsd: 5,
      });
    });

    it('should return a closed short position when fully closed', () => {
      const fills: FillData[] = [
        {
          coin: 'ETH',
          displayName: 'Ethereum',
          px: '3500.0',
          sz: '1.0',
          side: 'A',
          time: 1753378752000,
          startPosition: '0.0',
          dir: 'Open Short',
          closedPnl: '0.0',
        },
        {
          coin: 'ETH',
          displayName: 'Ethereum',
          px: '3400.0',
          sz: '1.0',
          side: 'B',
          time: 1753378853000,
          startPosition: '-1.0',
          dir: 'Close Short',
          closedPnl: '100.0',
        },
      ];

      const result = processPositionHistory(fills);

      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        symbol: 'ETH',
        displayName: 'Ethereum',
        chain: TokenChain.HyperPerps,
        isLong: false,
        openedAt: 1753378752,
        closedAt: 1753378853,
        sizeInNative: 1.0,
        sizeInUsd: 3500,
        entryPriceInUsd: 3500,
        exitPriceInUsd: 3400,
        pnlInUsd: 100,
      });
    });
  });

  describe('adding to position', () => {
    it('should handle adding to a long position then closing', () => {
      const fills: FillData[] = [
        {
          coin: 'BTC',
          displayName: 'Bitcoin',
          px: '100000.0',
          sz: '0.001',
          side: 'B',
          time: 1753378752000,
          startPosition: '0.0',
          dir: 'Open Long',
          closedPnl: '0.0',
        },
        {
          coin: 'BTC',
          displayName: 'Bitcoin',
          px: '102000.0',
          sz: '0.001',
          side: 'B',
          time: 1753378800000,
          startPosition: '0.001',
          dir: 'Buy',
          closedPnl: '0.0',
        },
        {
          coin: 'BTC',
          displayName: 'Bitcoin',
          px: '105000.0',
          sz: '0.002',
          side: 'A',
          time: 1753378900000,
          startPosition: '0.002',
          dir: 'Close Long',
          closedPnl: '8.0',
        },
      ];

      const result = processPositionHistory(fills);

      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        symbol: 'BTC',
        isLong: true,
        sizeInNative: 0.002,
        sizeInUsd: 202, // 100 + 102
        entryPriceInUsd: 101000, // average of 100000 and 102000
        exitPriceInUsd: 105000,
        pnlInUsd: 8,
      });
    });
  });

  describe('partial close', () => {
    it('should track partial close correctly', () => {
      const fills: FillData[] = [
        {
          coin: 'BTC',
          displayName: 'Bitcoin',
          px: '100000.0',
          sz: '0.002',
          side: 'B',
          time: 1753378752000,
          startPosition: '0.0',
          dir: 'Open Long',
          closedPnl: '0.0',
        },
        {
          coin: 'BTC',
          displayName: 'Bitcoin',
          px: '105000.0',
          sz: '0.001',
          side: 'A',
          time: 1753378800000,
          startPosition: '0.002',
          dir: 'Partial Close',
          closedPnl: '5.0',
        },
        {
          coin: 'BTC',
          displayName: 'Bitcoin',
          px: '110000.0',
          sz: '0.001',
          side: 'A',
          time: 1753378900000,
          startPosition: '0.001',
          dir: 'Close Long',
          closedPnl: '10.0',
        },
      ];

      const result = processPositionHistory(fills);

      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        symbol: 'BTC',
        isLong: true,
        sizeInNative: 0.001, // After partial close
        exitPriceInUsd: 110000,
        pnlInUsd: 15, // 5 + 10
      });
    });
  });

  describe('multiple positions', () => {
    it('should handle multiple different coin positions', () => {
      const fills: FillData[] = [
        {
          coin: 'BTC',
          displayName: 'Bitcoin',
          px: '100000.0',
          sz: '0.001',
          side: 'B',
          time: 1753378752000,
          startPosition: '0.0',
          dir: 'Open Long',
          closedPnl: '0.0',
        },
        {
          coin: 'ETH',
          displayName: 'Ethereum',
          px: '3500.0',
          sz: '1.0',
          side: 'A',
          time: 1753378753000,
          startPosition: '0.0',
          dir: 'Open Short',
          closedPnl: '0.0',
        },
        {
          coin: 'BTC',
          displayName: 'Bitcoin',
          px: '105000.0',
          sz: '0.001',
          side: 'A',
          time: 1753378800000,
          startPosition: '0.001',
          dir: 'Close Long',
          closedPnl: '5.0',
        },
        {
          coin: 'ETH',
          displayName: 'Ethereum',
          px: '3400.0',
          sz: '1.0',
          side: 'B',
          time: 1753378900000,
          startPosition: '-1.0',
          dir: 'Close Short',
          closedPnl: '100.0',
        },
      ];

      const result = processPositionHistory(fills);

      expect(result).toHaveLength(2);
      // Should be sorted by openedAt descending (most recent first)
      expect(result[0].symbol).toBe('ETH');
      expect(result[1].symbol).toBe('BTC');
    });

    it('should handle multiple positions on same coin sequentially', () => {
      const fills: FillData[] = [
        // First position
        {
          coin: 'BTC',
          displayName: 'Bitcoin',
          px: '100000.0',
          sz: '0.001',
          side: 'B',
          time: 1753378752000,
          startPosition: '0.0',
          dir: 'Open Long',
          closedPnl: '0.0',
        },
        {
          coin: 'BTC',
          displayName: 'Bitcoin',
          px: '105000.0',
          sz: '0.001',
          side: 'A',
          time: 1753378800000,
          startPosition: '0.001',
          dir: 'Close Long',
          closedPnl: '5.0',
        },
        // Second position
        {
          coin: 'BTC',
          displayName: 'Bitcoin',
          px: '110000.0',
          sz: '0.002',
          side: 'B',
          time: 1753378900000,
          startPosition: '0.0',
          dir: 'Open Long',
          closedPnl: '0.0',
        },
        {
          coin: 'BTC',
          displayName: 'Bitcoin',
          px: '115000.0',
          sz: '0.002',
          side: 'A',
          time: 1753379000000,
          startPosition: '0.002',
          dir: 'Close Long',
          closedPnl: '10.0',
        },
      ];

      const result = processPositionHistory(fills);

      expect(result).toHaveLength(2);
      // Should be sorted by openedAt descending
      expect(result[0].openedAt).toBe(1753378900);
      expect(result[0].pnlInUsd).toBe(10);
      expect(result[1].openedAt).toBe(1753378752);
      expect(result[1].pnlInUsd).toBe(5);
    });
  });

  describe('sorting', () => {
    it('should sort results by openedAt descending (most recent first)', () => {
      const fills: FillData[] = [
        {
          coin: 'ETH',
          displayName: 'Ethereum',
          px: '3500.0',
          sz: '1.0',
          side: 'B',
          time: 1753378752000,
          startPosition: '0.0',
          dir: 'Open Long',
          closedPnl: '0.0',
        },
        {
          coin: 'BTC',
          displayName: 'Bitcoin',
          px: '100000.0',
          sz: '0.001',
          side: 'B',
          time: 1753378800000,
          startPosition: '0.0',
          dir: 'Open Long',
          closedPnl: '0.0',
        },
        {
          coin: 'ETH',
          displayName: 'Ethereum',
          px: '3600.0',
          sz: '1.0',
          side: 'A',
          time: 1753378850000,
          startPosition: '1.0',
          dir: 'Close Long',
          closedPnl: '100.0',
        },
        {
          coin: 'BTC',
          displayName: 'Bitcoin',
          px: '105000.0',
          sz: '0.001',
          side: 'A',
          time: 1753378900000,
          startPosition: '0.001',
          dir: 'Close Long',
          closedPnl: '5.0',
        },
      ];

      const result = processPositionHistory(fills);

      expect(result).toHaveLength(2);
      expect(result[0].symbol).toBe('BTC');
      expect(result[0].openedAt).toBe(1753378800);
      expect(result[1].symbol).toBe('ETH');
      expect(result[1].openedAt).toBe(1753378752);
    });
  });

  describe('edge cases', () => {
    it('should return empty array for empty fills', () => {
      const result = processPositionHistory([]);
      expect(result).toHaveLength(0);
    });

    it('should handle fills out of order (sort by time internally)', () => {
      const fills: FillData[] = [
        // Close comes before open in array, but has later time
        {
          coin: 'BTC',
          displayName: 'Bitcoin',
          px: '105000.0',
          sz: '0.001',
          side: 'A',
          time: 1753378853000,
          startPosition: '0.001',
          dir: 'Close Long',
          closedPnl: '5.0',
        },
        {
          coin: 'BTC',
          displayName: 'Bitcoin',
          px: '100000.0',
          sz: '0.001',
          side: 'B',
          time: 1753378752000,
          startPosition: '0.0',
          dir: 'Open Long',
          closedPnl: '0.0',
        },
      ];

      const result = processPositionHistory(fills);

      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        symbol: 'BTC',
        isLong: true,
        entryPriceInUsd: 100000,
        exitPriceInUsd: 105000,
        pnlInUsd: 5,
      });
    });
  });
});
