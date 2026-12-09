'use client';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import CometDial from '@/components/CometDial';

/**
 * @param {{
 *   value?: number;
 *   defaultValue?: number;
 *   min?: number;
 *   max?: number;
 *   step?: number;
 *   unit?: string;
 *   label?: string;
 *   caption?: string;
 *   size?: number;
 *   disabled?: boolean;
 *   onChange?: (val: number) => void;
 *   onChangeEnd?: (val: number, detail?: any) => void;
 * }} props
 */
export default function CometDialPanel({
  value,
  defaultValue = 62,
  min = 0,
  max = 100,
  step = 1,
  unit = '%',
  label = 'Metric',
  caption = '',
  size = 180,
  disabled = false,
  onChange,
  onChangeEnd
}) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === 'dark';
  const accent = isDark ? '#6f9eff' : '#265cd6';
  const ink = isDark ? '#eef2fb' : '#161f38';

  return (
    <div className="cut-panel flex flex-col items-center justify-center p-5 text-center">
      <div className="mb-2 text-sm font-medium text-[var(--color-muted)]">{label}</div>
      <CometDial
        value={value}
        defaultValue={defaultValue}
        min={min}
        max={max}
        step={step}
        unit={unit}
        label={label}
        accent={accent}
        ink={ink}
        size={size}
        disabled={disabled}
        onChange={onChange}
        onChangeEnd={onChangeEnd}
      />
      {caption ? <p className="mt-2 max-w-[26ch] text-xs text-[var(--color-muted)]">{caption}</p> : null}
    </div>
  );
}
