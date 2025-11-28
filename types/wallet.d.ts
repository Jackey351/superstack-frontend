/* eslint-disable @typescript-eslint/no-explicit-any */
interface Window {
  solana?: {
    isPhantom?: boolean;
    connect(): Promise<{ publicKey: { toString(): string } }>;
    disconnect(): Promise<void>;
    on(event: string, callback: () => void): void;
  };
  ethereum?: {
    isMetaMask?: boolean;
    request(args: { method: string; params?: any[] }): Promise<any>;
    on(event: string, callback: (...args: any[]) => void): void;
  };
}
