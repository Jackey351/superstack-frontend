// LayerZero message status types
interface LayerZeroMessage {
  data: {
    status?: {
      name?: string;
    };
  }[];
}

interface QueryMsgOptions {
  interval?: number;
  maxAttempts?: number;
  stopOnStatus?: string[];
}

export const queryMsg = async (
  txhash: string,
  options?: QueryMsgOptions,
): Promise<LayerZeroMessage> => {
  const {
    interval = 10000,
    maxAttempts = 30,
    stopOnStatus = ['DELIVERED', 'FAILED'],
  } = options || {};

  const fetchMessage = async (): Promise<LayerZeroMessage> => {
    const res = await fetch(
      `https://scan.layerzero-api.com/v1/messages/tx/${txhash}`,
    );
    const data = await res.json();
    return data as LayerZeroMessage;
  };

  return new Promise((resolve, reject) => {
    let attempts = 0;
    let timeoutId: NodeJS.Timeout;

    const poll = async () => {
      try {
        attempts++;
        const result = await fetchMessage();

        // Check if we should stop polling
        const status = result.data?.[0]?.status?.name;
        if (status && stopOnStatus.includes(status)) {
          resolve(result);
          return;
        }

        // Check if we've exceeded max attempts
        if (attempts >= maxAttempts) {
          reject(
            new Error(
              `Max attempts (${maxAttempts}) reached for transaction ${txhash}`,
            ),
          );
          return;
        }

        // Continue polling
        timeoutId = setTimeout(poll, interval);
      } catch (error) {
        reject(error);
      }
    };

    // Start polling
    poll();

    // Return a cleanup function (though not used in Promise pattern)
    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  });
};
