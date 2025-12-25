import { VersionedTransaction, Connection } from '@solana/web3.js';

function encodeNumberToArrayLE(num: number, arraySize: number): Uint8Array {
  const result = new Uint8Array(arraySize);
  for (let i = 0; i < arraySize; i++) {
    result[i] = Number(num & 0xff);
    num >>= 8;
  }

  return result;
}

export function updatePriorityFee(
  tx: VersionedTransaction,
  computeUnitPrice: number,
  computeUnitLimit?: number,
) {
  const computeBudgetOfset = 1;
  const computeUnitPriceData = tx.message.compiledInstructions[1].data;
  const encodedPrice = encodeNumberToArrayLE(computeUnitPrice, 8);
  for (let i = 0; i < encodedPrice.length; i++) {
    computeUnitPriceData[i + computeBudgetOfset] = encodedPrice[i];
  }

  if (computeUnitLimit) {
    const computeUnitLimitData = tx.message.compiledInstructions[0].data;
    const encodedLimit = encodeNumberToArrayLE(computeUnitLimit, 4);
    for (let i = 0; i < encodedLimit.length; i++) {
      computeUnitLimitData[i + computeBudgetOfset] = encodedLimit[i];
    }
  }
}

/**
 * This function will simulate a Solana transaction, set appropriate priority fees, blockchash, and sign it.
 * @param solRpcUrl RPC URL of the Solana network.
 * @param txData What to execute.
 * @param solWallet Signer keypair.
 * @returns A signed Solana transaction ready for submission.
 */
export async function prepareSolanaTransaction(
  connection: Connection,
  txData: string,
  signTransaction: (tx: VersionedTransaction) => Promise<VersionedTransaction>,
) {
  // Deserialize the raw tx
  const tx = VersionedTransaction.deserialize(
    Buffer.from(txData.slice(2), 'hex'),
  );

  // Set recent blockhash for simulation
  const latestBlockhash = await connection.getLatestBlockhash();
  tx.message.recentBlockhash = latestBlockhash.blockhash;

  // --- FIRST SIGN --- required by simulateTransaction
  const simulatedTx = await connection.simulateTransaction(
    await signTransaction(tx),
  );

  const used = simulatedTx.value.unitsConsumed ?? 200_000;
  const NEW_CU_LIMIT = Math.ceil(used * 1.1);

  const feeHistory = await connection.getRecentPrioritizationFees();
  const fees = feeHistory.map((f) => f.prioritizationFee);

  let suggestedFee: number;
  if (fees.length === 0) {
    suggestedFee = 2_000;
  } else {
    fees.sort((a, b) => a - b);
    suggestedFee = fees[Math.floor(fees.length / 2)];
  }

  const NEW_CU_PRICE = suggestedFee;

  // Inject new compute unit price + limit
  updatePriorityFee(tx, NEW_CU_PRICE, NEW_CU_LIMIT);

  // Update blockhash again before final sign
  const { blockhash } = await connection.getLatestBlockhash();
  tx.message.recentBlockhash = blockhash;

  // --- FINAL SIGN ---
  const finalTx = await signTransaction(tx);

  return finalTx;
}
