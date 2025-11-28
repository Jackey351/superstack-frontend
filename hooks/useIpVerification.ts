import { useEffect, useState, useRef } from 'react';
import { performIpVerification } from '@/lib/utils/ipVerification';

interface IpVerificationState {
  loading: boolean;
  verified: boolean;
  blocked: boolean;
  reason?: string;
  message?: string;
  error?: string;
}

const onRestrictedPage = () => {
  return (
    window.location.pathname === '/restricted' ||
    window.location.pathname === '/vpn-restricted'
  );
};

export const useIpVerification = (autoVerify: boolean = true) => {
  const [state, setState] = useState<IpVerificationState>({
    loading: true,
    verified: false,
    blocked: false,
  });
  const loadingRef = useRef(false);

  const verify = async () => {
    if (onRestrictedPage()) {
      return;
    }
    if (loadingRef.current) {
      return;
    }
    loadingRef.current = true;
    setState((prev) => ({ ...prev, loading: true }));

    try {
      const result = await performIpVerification();

      setState({
        loading: false,
        verified: result.success,
        blocked: result.blocked,
        reason: result.reason,
        message: result.message,
      });
    } catch (error) {
      console.log('->>>>>>>>>>ip verify error->', error);
      setState({
        loading: false,
        verified: false,
        blocked: true,
        error: error instanceof Error ? error.message : 'Verification failed',
      });
    } finally {
      loadingRef.current = false;
    }
  };

  useEffect(() => {
    if (autoVerify) {
      verify();
    }
  }, [autoVerify]);

  return {
    ...state,
    verify,
  };
};
