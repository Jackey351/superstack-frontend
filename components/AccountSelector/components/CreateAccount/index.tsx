import { Dialog } from '@/components/ui/dialog';
import React, { useRef } from 'react';
import { useTranslations } from 'next-intl';
import { CreateAccountStep, useAccountSelector } from '../../context';
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import SelectMode from './SelectMode';
import AccountName from './AccountName';
import { motion, AnimatePresence } from 'framer-motion';
// import { ArrowLeft } from 'lucide-react';

const CreateAccountDialog = () => {
  const t = useTranslations();
  const {
    currentStep,
    createAccountOpen,
    setCreateAccountOpen,
    // setCurrentStep,
    // setMode,
  } = useAccountSelector();
  const isInitialRender = useRef(true);

  // const handleBack = useCallback(() => {
  //   setMode(null as unknown as Parameters<typeof setMode>[0]);
  //   setCurrentStep(CreateAccountStep.SELECT_MODE);
  // }, [setMode, setCurrentStep]);

  return (
    <Dialog open={createAccountOpen} onOpenChange={setCreateAccountOpen}>
      <DialogContent className="bg-white-100-gradient border-white-200 top-auto bottom-0 left-0 h-auto max-h-[50vh] w-[400px]! w-full max-w-none! translate-x-0 translate-y-0 gap-0 overflow-y-auto border p-0 backdrop-blur-[50px] sm:top-[50%] sm:bottom-1/2 sm:bottom-auto sm:left-[50%] sm:max-h-none sm:translate-x-[-50%] sm:-translate-y-1/2">
        <DialogHeader className="border-white-200 relative mt-1 flex h-[48px] w-full justify-center border-b">
          {/* {currentStep === CreateAccountStep.SET_ACCOUNT_NAME && (
            <button
              onClick={handleBack}
              className="absolute top-1/2 left-4 -translate-y-[60%] cursor-pointer text-slate-400 transition-colors duration-200 hover:text-slate-50"
            >
              <ArrowLeft className="size-4" />
            </button>
          )} */}
          <DialogTitle className="flex w-full items-center justify-center text-base font-normal">
            {currentStep === CreateAccountStep.SELECT_MODE
              ? t('Select Account Mode')
              : t('Set Account Name')}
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
                isInitialRender.current &&
                currentStep === CreateAccountStep.SELECT_MODE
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
              <div className="flex flex-col gap-2 p-4">
                {currentStep === CreateAccountStep.SELECT_MODE && (
                  <SelectMode />
                )}
                {currentStep === CreateAccountStep.SET_ACCOUNT_NAME && (
                  <AccountName />
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
};

export default CreateAccountDialog;
