import React, { useCallback, useMemo, useState } from "react";

import { PktsInputNumberProps } from "./PktsInputNumber.types";
import PktsInputText from "../PktsInputText";
import { PktsIcon } from "../PktsIcon/PktsIcon";
import PktsIconButton from "../PktsIconButton";
import {
  boundNumber,
  getPrecision,
  parseNumber,
  roundToPrecision,
} from "./utils";
import { clsx } from "clsx";

/**
 * ESInputSearch Component
 *
 * @param {ESInputNumberProps} props
 * @returns {React.ReactElement}
 */
const PktsInputNumber: React.FC<PktsInputNumberProps> = ({
  variant = "primary",
  error = false,
  defaultValue = "0",
  onAddClick,
  onMinusClick,
  className,
  min,
  max,
  step,
  ...props
}) => {
  const [minValue, maxValue, stepValue] = useMemo(() => {
    return [
      parseNumber(min, -Infinity),
      parseNumber(max, Infinity),
      parseNumber(step, 1),
    ];
  }, [min, max, step]);

  const [value, setValue] = useState<string>(defaultValue as string);
  const [_error, setError] = useState<boolean>(error);

  const precision = Math.max(
    getPrecision(step ?? 0),
    getPrecision(max ?? 0),
    getPrecision(min ?? 0),
  );

  const addValue = useCallback(
    (amount: number) => {
      const numValue = parseNumber(value);
      // increment and decrement buttons only work when the value is a valid number
      if (isNaN(numValue)) {
        setError(true);
        return;
      }
      const newValue = roundToPrecision(
        boundNumber(numValue + amount, minValue, maxValue),
        precision,
      );
      setValue(String(newValue));
    },
    [value, minValue, maxValue],
  );

  const onChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = parseNumber(event.target.value);
      setValue(event.target.value);
      setError(isNaN(newValue));

      if (props.onChange) {
        props.onChange(event);
      }
    },
    [props.onChange],
  );

  const increment = useCallback(() => {
    addValue(stepValue);
    if (onAddClick) onAddClick();
  }, [addValue, stepValue, onAddClick]);

  const decrement = useCallback(() => {
    addValue(-stepValue);
    if (onMinusClick) onMinusClick();
  }, [addValue, stepValue, onMinusClick]);

  const actionButton = useMemo(
    () => [
      <PktsIconButton key="increment" variant="simple" size="badge" onClick={increment} aria-label="Increment">
        <PktsIcon name="plus" />
      </PktsIconButton>,
      <PktsIconButton key="decrement" variant="simple" size="badge" onClick={decrement} aria-label="Decrement">
        <PktsIcon name="minus" />
      </PktsIconButton>,
    ],
    [stepValue, addValue],
  );

  const classNames = clsx("pkts-input-number", className);

  return (
    <PktsInputText
      {...props}
      type="number"
      value={value}
      variant={variant}
      error={error || _error}
      className={classNames}
      onChange={onChange}
      min={min}
      max={max}
      step={step}
      actionButtons={actionButton}
    />
  );
};

PktsInputNumber.displayName = "PktsInputNumber";

export default PktsInputNumber;
