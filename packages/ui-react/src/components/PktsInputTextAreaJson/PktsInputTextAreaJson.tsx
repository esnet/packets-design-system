import React, { forwardRef, useState, useEffect } from 'react';
import clsx from 'clsx';
import { Text } from 'lucide-react';
import { PktsInputTextAreaJsonProps } from './PktsInputTextAreaJson.types';
import PktsButton from '../PktsButton';
import PktsDivider from '../PktsDivider';

type JsonStatus = 'valid' | 'invalid' | null;

function validateJson(val: string): JsonStatus {
  if (!val.trim()) return null;
  try { JSON.parse(val); return 'valid'; }
  catch { return 'invalid'; }
}

const PktsInputTextAreaJson = forwardRef<HTMLTextAreaElement, PktsInputTextAreaJsonProps>(
  function PktsInputTextAreaJson(
    {
      variant = 'primary',
      error = false,
      resize = 'none',
      disabled,
      className,
      defaultValue,
      value: valueProp,
      onChange,
      ...props
    },
    ref
  ) {
    const isControlled = valueProp !== undefined;
    const initialValue = String(valueProp ?? defaultValue ?? '');

    const [internalValue, setInternalValue] = useState(initialValue);
    const [jsonStatus, setJsonStatus] = useState<JsonStatus>(() => validateJson(initialValue));

    const value = isControlled ? String(valueProp) : internalValue;

    useEffect(() => {
      if (valueProp !== undefined) {
        setJsonStatus(validateJson(String(valueProp)));
      }
    }, [valueProp]);

    function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
      const val = e.target.value;
      if (!isControlled) setInternalValue(val);
      setJsonStatus(validateJson(val));
      onChange?.(e);
    }

    function handleFormat() {
      if (jsonStatus !== 'valid') return;
      try {
        const formatted = JSON.stringify(JSON.parse(value), null, 2);
        if (!isControlled) setInternalValue(formatted);
        setJsonStatus('valid');
        onChange?.({ target: { value: formatted } } as React.ChangeEvent<HTMLTextAreaElement>);
      } catch { /* noop: value was already validated as valid JSON */ }
    }

    const jsonError = jsonStatus === 'invalid';

    return (
      <div className="pkts-input-text-area-json">
        <div
          className={clsx(
            'pkts-input-text-area',
            variant === 'branded' && 'pkts-branded',
            resize && `pkts-${resize}`,
            (error || jsonError) && 'pkts-error',
            disabled && 'pkts-disabled',
            className,
          )}
        >
          <textarea
            {...props}
            ref={ref}
            disabled={disabled}
            value={value}
            onChange={handleChange}
          />
          <Text />
          <PktsDivider className="compact" />
          <div className="pkts-input-text-area-json__toolbar">
            <span
              className={clsx(
                'input-message',
                jsonStatus === 'valid' && 'pkts-success',
                jsonStatus === 'invalid' && 'pkts-error',
              )}
              aria-live="polite"
            >
              {jsonStatus === 'valid' && 'Valid JSON'}
              {jsonStatus === 'invalid' && 'Invalid JSON'}
            </span>
            <PktsButton
              variant="minimal"
              size="xsmall"
              disabled={jsonStatus !== 'valid' || disabled}
              onClick={handleFormat}
            >
              Format JSON
            </PktsButton>
          </div>
        </div>
      </div>
    );
  }
);

PktsInputTextAreaJson.displayName = 'PktsInputTextAreaJson';

export { PktsInputTextAreaJson };
export default PktsInputTextAreaJson;
