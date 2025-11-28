import React, { useRef } from 'react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import Home from './routes/home';
import EmailVerify from './routes/emailVerify';
import CryptoWallets from './routes/cryptoWallets';
import Loading from './routes/loading';
import { useWalletConnectContext } from './context';

const AnimatedRoutes = ({
  isBackup,
  isConnectWallet,
}: {
  isBackup?: boolean;
  isConnectWallet?: boolean;
}) => {
  const location = useLocation();
  const isInitialRender = useRef(true);

  return (
    <motion.div
      layout
      className="overflow-hidden"
      transition={{
        layout: {
          type: 'spring',
          stiffness: 400,
          damping: 30,
          mass: 0.5,
        },
      }}
    >
      <AnimatePresence mode="sync">
        <motion.div
          key={location.pathname}
          initial={
            isInitialRender.current && location.pathname === '/'
              ? { opacity: 1, height: 'auto' }
              : { opacity: 0, height: 0 }
          }
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{
            type: 'spring',
            stiffness: 400,
            damping: 30,
            mass: 0.5,
            opacity: {
              duration: 0.2,
              ease: 'easeOut',
            },
          }}
          onAnimationComplete={() => {
            if (isInitialRender.current) {
              isInitialRender.current = false;
            }
          }}
        >
          <Routes location={location}>
            <Route
              path="/"
              element={
                isBackup || isConnectWallet ? (
                  <CryptoWallets
                    isBackup={isBackup}
                    isConnectWallet={isConnectWallet}
                  />
                ) : (
                  <Home />
                )
              }
            />
            <Route path="/loading" element={<Loading />} />
            <Route path="/email-verify" element={<EmailVerify />} />
            <Route path="/crypto-wallets" element={<CryptoWallets />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
};

const WalletConnectRoutes = ({
  isBackup,
  isConnectWallet,
}: {
  isBackup?: boolean;
  isConnectWallet?: boolean;
}) => {
  const { isLoading } = useWalletConnectContext();

  return (
    <MemoryRouter initialEntries={isLoading ? ['/loading'] : ['/']}>
      <AnimatedRoutes isBackup={isBackup} isConnectWallet={isConnectWallet} />
    </MemoryRouter>
  );
};

export default WalletConnectRoutes;
