import { DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FC, useMemo, useRef } from 'react';
import SelectToken from './SelectToken';
import { ArrowLeft } from 'lucide-react';
import { useSubAccountTransferContext } from './context';
import {
  SubAccountTransferStep,
  SubAccountTransferType,
} from './context/types';
import { useTranslations } from 'next-intl';
import Start from './Start';
import { Form } from '@/components/ui/form';
import { AnimatePresence, motion } from 'framer-motion';
import SelectAccount from './SelectAccount';

const Content: FC = () => {
  const t = useTranslations();
  const { currentStep, setCurrentStep, form, type } =
    useSubAccountTransferContext();
  const isInitialRender = useRef(true);

  const nodeMap = useMemo(() => {
    const nodeMap: Record<string, { title: string; content: React.ReactNode }> =
      {
        [SubAccountTransferStep.Start]: {
          title:
            type === SubAccountTransferType.Deposit
              ? t('Deposit')
              : t('Withdraw'),
          content: <Start />,
        },
        [SubAccountTransferStep.SelectToken]: {
          title: t('Select Token'),
          content: <SelectToken />,
        },
        [SubAccountTransferStep.SelectAccount]: {
          title: t('Select Account'),
          content: <SelectAccount />,
        },
      };
    return nodeMap;
  }, [t, type]);

  return (
    <>
      <DialogHeader className="border-white-200 mt-1 flex h-[48px] w-full justify-center">
        <DialogTitle className="relative flex w-full items-center justify-center">
          {![SubAccountTransferStep.Start].includes(currentStep) && (
            <ArrowLeft
              className="absolute top-1/2 left-4 size-4 -translate-y-1/2 cursor-pointer text-slate-500 transition-colors duration-200 hover:text-slate-50"
              onClick={() => setCurrentStep(SubAccountTransferStep.Start)}
            />
          )}
          <span className="mx-auto text-base font-normal">
            {nodeMap[currentStep].title}
          </span>
        </DialogTitle>
      </DialogHeader>
      <Form {...form}>
        <motion.form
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
                currentStep === SubAccountTransferStep.Start
                  ? { opacity: 1, height: 'auto' } // No height animation on initial render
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
              {nodeMap[currentStep].content}
            </motion.div>
          </AnimatePresence>
        </motion.form>
      </Form>
    </>
  );
};

export default Content;
