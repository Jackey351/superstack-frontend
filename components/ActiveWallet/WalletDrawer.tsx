import React, { FC, useCallback, useEffect, useState } from 'react';
import { Drawer } from '../ui/drawer';
import WalletContent from './WalletContent';
import { useActiveWallet } from '@/context/wallet';
import { ActiveWalletProvider } from './context';
import { toast } from 'sonner';
import {
  LoginType,
  Storage,
  retrieveAndClearCodeVerifierAndChallenge,
} from 'superstack-wallet-sdk';
import { useTranslations } from 'next-intl';
import { useWalletConnectContext } from '../WalletConnect/context';

const WalletDrawer: FC<{
  trigger: React.ReactNode;
  initialPath?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}> = ({ trigger, initialPath, open, onOpenChange }) => {
  const t = useTranslations();
  const { wallet, connect } = useActiveWallet();
  const [drawerAnimationEnded, setDrawerAnimationEnded] = useState(false);
  const { client } = useWalletConnectContext();

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (open) {
        if (wallet?.solanaAddress) {
          onOpenChange(true);
        } else {
          connect();
        }
      } else {
        onOpenChange(false);
        setDrawerAnimationEnded(false);
      }
    },
    [connect, wallet?.solanaAddress, onOpenChange],
  );

  useEffect(() => {
    if (open) {
      setTimeout(() => {
        setDrawerAnimationEnded(true);
      }, 500);
    }
  }, [open]);
  useEffect(() => {
    const handleWalletDisconnected = () => {
      onOpenChange(false);
      setDrawerAnimationEnded(false);
    };

    window.addEventListener('wallet-disconnected', handleWalletDisconnected);

    return () => {
      window.removeEventListener(
        'wallet-disconnected',
        handleWalletDisconnected,
      );
    };
  }, [onOpenChange]);
  useEffect(() => {
    const handleWalletClose = () => {
      onOpenChange(false);
      setDrawerAnimationEnded(false);
    };

    window.addEventListener('wallet-close', handleWalletClose);

    return () => {
      window.removeEventListener('wallet-close', handleWalletClose);
    };
  }, [onOpenChange]);

  useEffect(() => {
    const checkCallback = async () => {
      if (!client) {
        return;
      }
      const isGoogleAuthBind = Storage.getIsGoogleAuthBind();
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const walletOauthProvider = urlParams.get('wallet_oauth_provider');
        const walletOauthState = urlParams.get('wallet_oauth_state');
        const walletOauthCode = urlParams.get('wallet_oauth_code');
        if (walletOauthProvider && walletOauthState && walletOauthCode) {
          const result =
            retrieveAndClearCodeVerifierAndChallenge(walletOauthProvider);
          if (!result) {
            throw new Error('No code verifier found');
          }
          const { codeVerifier } = result;
          let type: LoginType;
          if (walletOauthProvider === 'twitter') {
            type = 'TwitterOAuth';
          } else if (walletOauthProvider === 'google') {
            type = 'GoogleOAuth';
          } else {
            throw new Error('Unsupported provider');
          }

          if (isGoogleAuthBind) {
            try {
              const res = await client?.bind(type, {
                state: walletOauthState,
                code: walletOauthCode,
                code_verifier: codeVerifier,
              });
              const socialLink = res?.social_links.find(
                (item) => Object.keys(item)[0] === 'GoogleAccountEmail',
              );
              const googleAccountEmail =
                socialLink?.['GoogleAccountEmail' as keyof typeof socialLink];
              if (googleAccountEmail) {
                toast.success(`${googleAccountEmail} ${t(`connected`)}`);
              }

              // eslint-disable-next-line @typescript-eslint/no-explicit-any
            } catch (error: any) {
              const errorMessage =
                error?.response?.data?.error || 'Unknown OAuth bind error';
              console.error('OAuth bind error:', errorMessage);

              if (
                errorMessage ===
                'This social account has already been bound to another user'
              ) {
                toast.error(
                  t('This social account is linked to another account'),
                );
              } else if (
                errorMessage === 'You have already bound to this social account'
              ) {
                toast.error(t(errorMessage));
              }
            }
          }

          // Preserve existing query params except OAuth ones
        }
      } catch (e) {
        console.log('oauth login error: ', e);
      } finally {
        const newUrl = new URL(window.location.href);
        newUrl.searchParams.delete('wallet_oauth_provider');
        newUrl.searchParams.delete('wallet_oauth_state');
        newUrl.searchParams.delete('wallet_oauth_code');
        history.replaceState(null, '', newUrl.toString());
        if (isGoogleAuthBind) {
          Storage.saveIsGoogleAuthBind(false);
        }
      }
    };

    checkCallback();
  }, [client, t]);

  return (
    <ActiveWalletProvider drawerAnimationEnded={drawerAnimationEnded}>
      <Drawer
        handleOnly
        // Prevent the keyboard from failing to push the dialog up when a drawer and a dialog are open simultaneously on mobile.
        repositionInputs={false}
        open={open}
        onOpenChange={handleOpenChange}
        direction="right"
      >
        {trigger}
        <WalletContent initialPath={initialPath} />
      </Drawer>
    </ActiveWalletProvider>
  );
};

export default WalletDrawer;
