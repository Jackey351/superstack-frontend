import { cn } from '@/lib/utils';
import BigNumber from 'bignumber.js';
import numbro from 'numbro';
import React, { FC } from 'react';

const getNumber = (value: number) => {
  if (value === 0 || value === 1) {
    return '';
  }
  return '0'.repeat(value - 1);
};

const subscriptDigits: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
};

const getFootnoteNumber = (value: number) => {
  if (value === 0 || value === 1) {
    return '';
  }

  return String(value)
    .split('')
    .map((item) => subscriptDigits[item])
    .join('');
};

interface DisplayNumberParams {
  amount: string | number | BigNumber;
  customFormat?: numbro.Format | string;
  noAbbreviationBelow?: number;
  decimalsCount?: number | 'all';
  optionalMantissa?: boolean;
  trimMantissa?: boolean;
  thousandSeparated?: boolean;
  output?: 'number' | 'currency' | 'percent' | 'byte' | 'time';
  footnote?: boolean;
  zerosLengthForFootnote?: number;
}

export function formatNumber({
  amount,
  customFormat,
  noAbbreviationBelow = 10000,
  decimalsCount = 2,
  optionalMantissa = false,
  trimMantissa = true,
  thousandSeparated = true,
  output,
  footnote,
  zerosLengthForFootnote = 8,
}: DisplayNumberParams) {
  const value = BigNumber(amount);
  const absValue = value.abs();
  const isZero = value.isZero();

  let displayedValue: string = '';

  if (isZero) {
    displayedValue = '0.00';
  } else if (
    (value.lte(1) && value.gt(0)) ||
    (value.gte(-1) && value.lt(0)) ||
    decimalsCount !== 2
  ) {
    const str = value.toString();
    if (str.includes('e')) {
      const [, exponent] = str.split('e');
      const absExponent = Math.abs(parseInt(exponent));
      const fullNumber = value.toFixed(Math.abs(absExponent) + 1);
      const decimalPart = fullNumber.split('.')[1];
      const zeros = decimalPart.match(/^0*/)?.[0].length || 0;
      const remainingDigits = decimalPart.slice(zeros);

      let _decimalsCount =
        decimalsCount === 'all'
          ? remainingDigits.length
          : Math.min(decimalsCount, remainingDigits.length);
      if (remainingDigits.length === 2) {
        _decimalsCount = 2;
      }
      if (zeros > zerosLengthForFootnote && footnote === undefined) {
        footnote = true;
      }
      displayedValue = `${value.lt(0) ? '-' : ''}0.0${(footnote
        ? getFootnoteNumber
        : getNumber)(zeros)}${remainingDigits.slice(0, _decimalsCount)}`;
    } else {
      const match = str.match(/(\d+)\.(0*)(\d+)/);
      if (match) {
        const [, int, zeros, remainingDigits] = match;
        let _decimalsCount =
          decimalsCount === 'all'
            ? Math.min(2, remainingDigits.length)
            : Math.min(decimalsCount, remainingDigits.length);

        if (remainingDigits.length === 2) {
          _decimalsCount = 2;
        }

        if (zeros.length > zerosLengthForFootnote && footnote === undefined) {
          footnote = true;
        }
        displayedValue = `${value.lt(0) ? '-' : ''}${numbro(int).format({
          thousandSeparated,
          optionalMantissa,
          trimMantissa,
          currencySymbol: '$',
          currencyPosition: 'prefix',
          ...(output && {
            output,
            currencySymbol: '$',
            currencyPosition: 'prefix',
          }),
        })}${zeros.length === 0 && !remainingDigits.slice(0, _decimalsCount) ? '' : '.'}${zeros.length === 0 ? '' : 0}${(footnote
          ? getFootnoteNumber
          : getNumber)(
          zeros.length,
        )}${remainingDigits.slice(0, _decimalsCount)}`;
      } else {
        displayedValue =
          decimalsCount === 'all'
            ? numbro(str).format({
                thousandSeparated,
                optionalMantissa,
                trimMantissa,
                ...(output && {
                  output,
                  currencySymbol: '$',
                  currencyPosition: 'prefix',
                }),
              })
            : numbro(value).format({
                thousandSeparated,
                mantissa: decimalsCount,
                optionalMantissa,
                trimMantissa,
                ...(output && {
                  output,
                  currencySymbol: '$',
                  currencyPosition: 'prefix',
                }),
              });
      }
    }
  } else {
    // Use different formatting based on the value
    if (absValue.lt(noAbbreviationBelow) && !customFormat) {
      // For values below the threshold, don't use abbreviations
      displayedValue = numbro(value)
        .format({
          thousandSeparated,
          mantissa: 2,
          optionalMantissa,
          trimMantissa,
          ...(output && {
            output,
            currencySymbol: '$',
            currencyPosition: 'prefix',
          }),
        })
        .toUpperCase();
    } else {
      // For larger values or when custom format is provided, use the original format
      displayedValue = numbro(value)
        .format(
          customFormat || {
            thousandSeparated,
            mantissa: 2,
            optionalMantissa,
            trimMantissa,
            average: true,
            lowPrecision: false,
            abbreviations: {
              thousand: 'K',
              million: 'M',
              billion: 'B',
            },
            ...(output && {
              output,
              currencySymbol: '$',
              currencyPosition: 'prefix',
            }),
          },
        )
        .toUpperCase();
    }
  }

  return displayedValue;
}

export function formatCandleNumber({
  amount,
  decimalsCount,
  fixedDecimalsCount = 5,
}: {
  amount: number | string | BigNumber;
  decimalsCount: number;
  fixedDecimalsCount?: number;
}) {
  const value = BigNumber(amount);

  if (value.gte(1)) {
    return formatNumber({
      amount,
      decimalsCount: Math.min(decimalsCount, fixedDecimalsCount),
    });
  }

  const str = value.toString();
  let leadingZeros = 0;
  // let remainingDigitsLength = 0;
  if (str.includes('e')) {
    const [, exponent] = str.split('e');
    const absExponent = Math.abs(parseInt(exponent));
    const fullNumber = value.toFixed(Math.abs(absExponent) + 1);
    const decimalPart = fullNumber.split('.')[1];
    leadingZeros = decimalPart.match(/^0*/)?.[0].length || 0;
    // remainingDigitsLength = decimalPart.slice(leadingZeros).length;
  } else {
    const match = str.match(/(\d+)\.(0*)(\d+)/);
    if (match) {
      const [
        ,
        ,
        zeros,
        // remainingDigits
      ] = match;
      leadingZeros = zeros.length;
      // remainingDigitsLength = remainingDigits.length;
    }
  }

  return formatNumber({
    amount,
    decimalsCount:
      leadingZeros >= 3
        ? decimalsCount
        : Math.min(decimalsCount, fixedDecimalsCount),
    footnote: leadingZeros >= 3,
  });
}

const DisplayNumber: FC<
  {
    className?: string;
    colored?: boolean;
    prefix?: React.ReactNode;
    suffix?: string;
    showSign?: boolean;
    showLTSign?: boolean;
    style?: React.CSSProperties;
  } & DisplayNumberParams
> = ({
  amount,
  prefix,
  suffix,
  className,
  colored,
  customFormat,
  noAbbreviationBelow = 10000,
  showSign,
  showLTSign = true,
  decimalsCount = 2,
  style,
  trimMantissa,
}) => {
  const value = BigNumber(amount);
  const isZero = value.isZero();
  const displayedValue = formatNumber({
    amount,
    customFormat,
    noAbbreviationBelow,
    decimalsCount,
    trimMantissa,
  });
  return (
    <span
      className={cn(
        {
          'text-red-400': value.lt(0) && colored,
          'text-green-400': value.gt(0) && colored,
          'text-slate-500': isZero,
        },
        className,
      )}
      style={style}
    >
      {showLTSign && value.lt(0) && prefix === '$' ? '-' : ''}
      {showSign && value.gt(0) && prefix === '$' ? '+' : ''}
      {prefix}
      {showSign && value.gt(0) && prefix !== '$' ? '+' : ''}
      {value.lt(0) && prefix ? displayedValue.replace('-', '') : displayedValue}
      {suffix}
    </span>
  );
};

export default DisplayNumber;
