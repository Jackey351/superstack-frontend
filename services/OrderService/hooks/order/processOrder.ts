import { IntlFunc } from '@/types';
import { toast } from 'sonner';

export interface OrderStep {
  toastMessage: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  step: () => Promise<any>;
  disabled: boolean;
}

export async function processOrder({
  steps,
  shouldShowToast,
  t,
}: {
  steps: Array<OrderStep>;
  shouldShowToast: boolean;
  t: IntlFunc;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let result: any = null;
  let toastId: string | number | undefined = undefined;
  let count = 1;
  const totalSteps = steps.filter((step) => !step.disabled).length;
  for (const step of steps) {
    if (step.disabled) {
      continue;
    }
    if (shouldShowToast) {
      const progressMessage = totalSteps > 1 ? ` (${count}/${totalSteps})` : '';
      if (toastId !== undefined) {
        toast.loading(step.toastMessage + progressMessage, {
          id: toastId,
        });
      } else {
        toastId = toast.loading(step.toastMessage + progressMessage);
      }
    }
    result = await step.step();
    count++;
  }
  if (shouldShowToast && toastId) {
    toast.success(t('Order placed successfully'), {
      id: toastId,
    });
  }
  return result;
}
