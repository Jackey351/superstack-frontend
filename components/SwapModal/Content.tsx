import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ArrowLeft } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { FC, ReactNode, useRef } from 'react';
import { useSwapContext } from '@/components/SwapModal/context';
import { SwapModalStep } from './context/types';
import TokenSelect from './TokenSelect';
import { motion, AnimatePresence } from 'framer-motion';
import Swap from './Swap';

const SwapModalContent: FC<{ trigger: ReactNode }> = ({ trigger }) => {
  const t = useTranslations();
  const { isOpen, setIsOpen, currentStep, setCurrentStep } = useSwapContext();
  const isInitialRender = useRef(true);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent
        className="bg-white-100-gradient border-white-200 top-auto bottom-0 left-0 max-h-[50vh] w-full max-w-none! translate-x-0 translate-y-0 gap-0 overflow-y-auto border p-0 backdrop-blur-[50px] sm:top-[50%] sm:bottom-1/2 sm:bottom-auto sm:left-[50%] sm:max-h-none sm:w-[400px]! sm:translate-x-[-50%] sm:-translate-y-1/2"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <DialogHeader className="border-white-200 mt-1 flex h-[48px] w-full justify-center border-b">
          <DialogTitle className="relative flex w-full items-center justify-center text-base font-normal">
            {currentStep !== SwapModalStep.Swap && (
              <ArrowLeft
                className="absolute top-1/2 left-4 size-4 -translate-y-1/2 cursor-pointer text-slate-500 transition-colors duration-200 hover:text-slate-50"
                onClick={() => setCurrentStep(SwapModalStep.Swap)}
              />
            )}
            {currentStep === SwapModalStep.Swap
              ? t('Transfer')
              : t('Select Coin')}
          </DialogTitle>
        </DialogHeader>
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
              key={currentStep}
              initial={
                isInitialRender.current && currentStep === SwapModalStep.Swap
                  ? false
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
                // After first animation completes, mark as not initial render
                if (isInitialRender.current) {
                  isInitialRender.current = false;
                }
              }}
            >
              {currentStep === SwapModalStep.Swap && <Swap />}
              {currentStep === SwapModalStep.SelectToken && <TokenSelect />}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
};

export default SwapModalContent;
