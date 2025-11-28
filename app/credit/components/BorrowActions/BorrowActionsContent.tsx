import { DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FC, useMemo } from 'react';
import { useBorrowActionsContext } from './context';
import { BorrowActionsType } from './context/types';
import { useTranslations } from 'next-intl';
import { Form } from '@/components/ui/form';
import Borrow from './components/Borrow';
import Repay from './components/Repay';
import Adjust from './components/Adjust';

const BorrowActionsContent: FC = () => {
  const t = useTranslations();
  const { form, type } = useBorrowActionsContext();

  const nodeMap = useMemo(() => {
    const nodeMap: Record<string, { title: string; content: React.ReactNode }> =
      {
        [BorrowActionsType.Borrow]: {
          title: t('Borrow'),
          content: <Borrow />,
        },
        [BorrowActionsType.Repay]: {
          title: t('Repay'),
          content: <Repay />,
        },
        [BorrowActionsType.Adjust]: {
          title: t('Add Margin'),
          content: <Adjust />,
        },
      };
    return nodeMap;
  }, [t]);

  return (
    <>
      <DialogHeader className="border-white-200 mt-1 flex h-[48px] w-full justify-center border-b">
        <DialogTitle className="relative flex w-full items-center justify-center">
          <span className="mx-auto text-base font-normal">
            {nodeMap[type].title}
          </span>
        </DialogTitle>
      </DialogHeader>
      <Form {...form}>
        <form className="overflow-hidden">{nodeMap[type].content}</form>
      </Form>
    </>
  );
};

export default BorrowActionsContent;
