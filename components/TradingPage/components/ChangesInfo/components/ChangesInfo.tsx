import React, { FC, useCallback, useEffect, useMemo, useState } from 'react';
import ChangesCard from './ChangesCard';
import ChangesDetailCard, { ChangesDetail } from './ChangesDetailCard';
import { useIsMobile } from '@/hooks/use-mobile';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
} from '@/components/ui/accordion';

const ChangesInfo: FC<{
  m15: number | undefined;
  m30: number | undefined;
  h4: number | undefined;
  h24: number | undefined;
  m15Detail?: ChangesDetail | null;
  m30Detail?: ChangesDetail | null;
  h4Detail?: ChangesDetail | null;
  h24Detail?: ChangesDetail | null;
  showDetail?: boolean;
}> = ({
  m15,
  m30,
  h4,
  h24,
  m15Detail,
  m30Detail,
  h4Detail,
  h24Detail,
  showDetail,
}) => {
  const isMobile = useIsMobile();
  const [selected, setSelected] = useState<
    'm15' | 'm30' | 'h4' | 'h24' | undefined
  >(undefined);

  const detailData = useMemo(() => {
    switch (selected) {
      case 'm15':
        return m15Detail;
      case 'm30':
        return m30Detail;
      case 'h4':
        return h4Detail;
      case 'h24':
        return h24Detail;
    }
  }, [selected, m15Detail, m30Detail, h4Detail, h24Detail]);

  const handleSelect = useCallback(
    (selected: 'm15' | 'm30' | 'h4' | 'h24') => {
      setSelected((prev) => {
        if (prev === selected && !isMobile) return undefined;
        return selected;
      });
    },
    [isMobile],
  );

  useEffect(() => {
    if (isMobile && !selected) {
      setSelected('m15');
    }
  }, [isMobile, selected]);

  if (!showDetail) {
    return (
      <ChangesCard
        m15={m15}
        m30={m30}
        h4={h4}
        h24={h24}
        containerClassName="md:border-t md:mt-4 border-white/4"
        itemClassName="hover:bg-transparent cursor-default"
      />
    );
  }

  if (isMobile) {
    return (
      <div className="flex w-full flex-col gap-0 border-b border-white/4 md:border-none">
        <ChangesCard
          m15={m15}
          m30={m30}
          h4={h4}
          h24={h24}
          selected={selected}
          onSelect={handleSelect}
        />
        <ChangesDetailCard data={detailData} />
      </div>
    );
  }

  return (
    <Accordion
      type="single"
      collapsible
      className="w-full border-y border-white/4"
      orientation="horizontal"
      value={selected ? 'item' : undefined}
    >
      <AccordionItem value="item">
        <div className="flex w-full flex-col gap-0">
          <ChangesCard
            m15={m15}
            m30={m30}
            h4={h4}
            h24={h24}
            selected={selected}
            onSelect={handleSelect}
          />
        </div>
        <AccordionContent className="pb-0">
          <ChangesDetailCard data={detailData} />
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

export default ChangesInfo;
