import { DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FC, useMemo, useRef } from 'react';
import SelectToken from './SelectToken';
import { ArrowLeft } from 'lucide-react';
import { useVaultActionsContext } from './context';
import { VaultActionsStep, VaultActionsType } from './context/types';
import { useTranslations } from 'next-intl';
import Start from './Start';
import { Form } from '@/components/ui/form';
import VaultDetails from './VaultDetails';
import Finish from './Finish';
import SelectVault from './SelectVault';
import SelectValidator from './SelectValidator';
import { AnimatePresence, motion } from 'framer-motion';
import SelectDestinationToken from './SelectDestinationToken';

const VaultActionsContent: FC = () => {
  const t = useTranslations();
  const { currentStep, setCurrentStep, form, type } = useVaultActionsContext();
  const isInitialRender = useRef(true);

  const nodeMap = useMemo(() => {
    const nodeMap: Record<
      string,
      Record<string, { title: string; content: React.ReactNode }>
    > = {
      [VaultActionsType.Create]: {
        [VaultActionsStep.Start]: {
          title: t('Vault Deposit'),
          content: <Start />,
        },
        [VaultActionsStep.SelectToken]: {
          title: t('Select Token'),
          content: <SelectToken />,
        },
        [VaultActionsStep.EditDescription]: {
          title: t('Vault Details'),
          content: <VaultDetails />,
        },
        [VaultActionsStep.Finish]: {
          title: t('Vault Created'),
          content: <Finish />,
        },
      },
      [VaultActionsType.Deposit]: {
        [VaultActionsStep.Start]: {
          title: t('Deposit'),
          content: <Start />,
        },
        [VaultActionsStep.SelectToken]: {
          title: t('Select Token'),
          content: <SelectToken />,
        },
        [VaultActionsStep.SelectVault]: {
          title: t('Select Vault'),
          content: <SelectVault />,
        },
      },
      [VaultActionsType.HyperbeatDeposit]: {
        [VaultActionsStep.Start]: {
          title: t('Deposit'),
          content: <Start />,
        },
        [VaultActionsStep.SelectToken]: {
          title: t('Select Token'),
          content: <SelectToken />,
        },
        [VaultActionsStep.SelectVault]: {
          title: t('Select Vault'),
          content: <SelectVault />,
        },
      },
      [VaultActionsType.Withdraw]: {
        [VaultActionsStep.Start]: {
          title: t('Withdraw'),
          content: <Start />,
        },
        [VaultActionsStep.SelectVault]: {
          title: t('Select Vault'),
          content: <SelectVault />,
        },
      },
      [VaultActionsType.HyperbeatWithdraw]: {
        [VaultActionsStep.Start]: {
          title: t('Withdraw'),
          content: <Start />,
        },
        [VaultActionsStep.SelectVault]: {
          title: t('Select Vault'),
          content: <SelectVault />,
        },
        [VaultActionsStep.SelectDestinationToken]: {
          title: t('Select Token'),
          content: <SelectDestinationToken />,
        },
      },
      [VaultActionsType.Stake]: {
        [VaultActionsStep.Start]: {
          title: t('Stake'),
          content: <Start />,
        },
        [VaultActionsStep.SelectValidator]: {
          title: t('Select Validator'),
          content: <SelectValidator />,
        },
      },
      [VaultActionsType.Unstake]: {
        [VaultActionsStep.Start]: {
          title: t('Unstake'),
          content: <Start />,
        },
        [VaultActionsStep.SelectValidator]: {
          title: t('Select Validator'),
          content: <SelectValidator />,
        },
      },
      [VaultActionsType.WithdrawToSpot]: {
        [VaultActionsStep.Start]: {
          title: t('Withdraw to Spot'),
          content: <Start />,
        },
      },
    };
    return nodeMap;
  }, [t]);

  return (
    <>
      <DialogHeader className="border-white-200 mt-1 flex h-[48px] w-full justify-center border-b">
        <DialogTitle className="relative flex w-full items-center justify-center">
          {![VaultActionsStep.Start, VaultActionsStep.Finish].includes(
            currentStep,
          ) && (
            <ArrowLeft
              className="absolute top-1/2 left-4 size-4 -translate-y-1/2 cursor-pointer text-slate-500 transition-colors duration-200 hover:text-slate-50"
              onClick={() => setCurrentStep(VaultActionsStep.Start)}
            />
          )}
          <span className="mx-auto text-base font-normal">
            {nodeMap[type][currentStep].title}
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
                currentStep === VaultActionsStep.Start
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
              {nodeMap[type][currentStep].content}
            </motion.div>
          </AnimatePresence>
        </motion.form>
      </Form>
    </>
  );
};

export default VaultActionsContent;
