// retry.ts
export type RetryOptions = {
  attempts?: number;
  delayMs?: number;
};

const sleep = (ms: number) => new Promise<void>((res) => setTimeout(res, ms));

export async function retry<T>(
  fn: () => Promise<T> | T,
  opts: RetryOptions = {},
): Promise<T> {
  const { attempts = 3, delayMs = 1000 } = opts;

  if (attempts <= 0) throw new Error('attempts must be >= 1');

  let lastErr: unknown;
  for (let tryNo = 1; tryNo <= attempts; tryNo++) {
    try {
      const result = await fn();
      return result;
    } catch (err) {
      lastErr = err;
      const isLast = tryNo === attempts;
      if (isLast) break;
      await sleep(delayMs);
    }
  }

  // 所有尝试用尽，抛出最后一次错误
  throw lastErr;
}
