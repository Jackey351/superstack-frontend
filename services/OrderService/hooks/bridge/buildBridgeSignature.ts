import { BRIDGE_ADDRESS_MAP } from '@/constants';
import { LAMPORTS_PER_SOL, PublicKey } from '@solana/web3.js';
import BigNumber from 'bignumber.js';
import { hashMessage, Hex, hexToBytes, parseEther, sha256 } from 'viem';

export async function buildBridgeSignature(params: {
  fromAddress: string;
  sourceNetwork: 'solana' | 'hypercore' | 'hyperevm' | 'solana_usdc';
  uiAmount: string;
}): Promise<Hex> {
  switch (params.sourceNetwork) {
    case 'solana': {
      const amountBytes = new Uint8Array(8);
      let tempAmount = BigInt(
        BigNumber(Number(params.uiAmount) * LAMPORTS_PER_SOL)
          .integerValue(BigNumber.ROUND_DOWN)
          .toNumber(),
      );
      for (let i = 0; i < 8; i++) {
        amountBytes[i] = Number(tempAmount & BigInt(0xff));
        tempAmount = tempAmount >> BigInt(8);
      }

      const message = new Uint8Array([
        ...new PublicKey(params.fromAddress).toBytes(), // 32 bytes
        ...new PublicKey(BRIDGE_ADDRESS_MAP.solana).toBytes(), // 32 bytes
        ...new TextEncoder().encode('solana'), // variable length
        ...amountBytes, // 8 bytes little-endian
      ]);
      // Hash with SHA256
      const messageHash = sha256(message);
      return messageHash;
    }
    case 'solana_usdc': {
      const amountBytes = new Uint8Array(8);
      let tempAmount = BigInt(
        BigNumber(Number(params.uiAmount) * 10 ** 6)
          .integerValue(BigNumber.ROUND_DOWN)
          .toNumber(),
      );
      for (let i = 0; i < 8; i++) {
        amountBytes[i] = Number(tempAmount & BigInt(0xff));
        tempAmount = tempAmount >> BigInt(8);
      }

      const message = new Uint8Array([
        ...new PublicKey(params.fromAddress).toBytes(), // 32 bytes
        ...new PublicKey(BRIDGE_ADDRESS_MAP.solana).toBytes(), // 32 bytes
        ...new TextEncoder().encode('solana_usdc'), // variable length
        ...amountBytes, // 8 bytes little-endian
      ]);
      // Hash with SHA256
      const messageHash = sha256(message);
      return messageHash;
    }
    case 'hypercore': {
      const message = new Uint8Array([
        ...hexToBytes(params.fromAddress as Hex, { size: 20 }), // 32 bytes
        ...hexToBytes(BRIDGE_ADDRESS_MAP.ethereum as Hex, { size: 20 }), // 32 bytes
        ...new TextEncoder().encode('hypercore'), // variable length
        ...new TextEncoder().encode(params.uiAmount),
      ]);
      return hashMessage({ raw: message });
    }
    case 'hyperevm': {
      const amountInWei = parseEther(params.uiAmount);

      const amountBytes = new Uint8Array(32);
      let tempAmount = amountInWei;
      for (let i = 0; i < 32; i++) {
        amountBytes[i] = Number(tempAmount & BigInt(0xff));
        tempAmount = tempAmount >> BigInt(8);
      }

      const message = new Uint8Array([
        ...hexToBytes(params.fromAddress as Hex, { size: 20 }), // 20 bytes
        ...hexToBytes(BRIDGE_ADDRESS_MAP.ethereum as Hex, { size: 20 }), // 20 bytes
        ...new TextEncoder().encode('hyperevm'), // variable length
        ...amountBytes, // 32 bytes little-endian
      ]);
      return hashMessage({ raw: message });
    }
    default:
      throw new Error('Unsupported network');
  }
}
