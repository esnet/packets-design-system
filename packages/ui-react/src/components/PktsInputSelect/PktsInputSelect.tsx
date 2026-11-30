import React, { useMemo } from "react";
import clsx from "clsx";
import { PktsInputSelectProps } from "./PktsInputSelect.types";
import useControllableState from "../../lib/hooks/useControllableState";
import usePopupState from "../../lib/hooks/usePopupState";
import { ChevronDown, X } from "lucide-react";
import PktsInputOption from "../PktsInputOption";

/**
 * Input Select Component.
 *
 * Single-selection dropdown with live search filtering. Mirrors the internal
 * structure of the `pkts-input-select` web component: a search input that
 * doubles as the value display, a chevron/clear action button, and a dropdown
 * that filters options as the user types.
 *
 * @param {PktsInputSelectProps} props
 * @returns {React.ReactElement}
 */
export function PktsInputSelect({
  variant = "primary",
  className,
  disabled,
  error,
  placeholder = "Select an option",
  name,
  value,
  defaultValue = "",
  onChange,
  options: optionsProp,
  children,
}: PktsInputSelectProps) {
  const anchorRef = React.useRef<HTMLDivElement>(null);
  const optionsRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const [dropdownOpen, setDropdownOpen] = usePopupState(
    anchorRef,
    optionsRef,
    false,
    "active",
  );

  const valueToText = useMemo(() => {
    const map: { [k: string]: string } = {};
    optionsProp?.forEach(({ value, label }) => { map[value] = label; });
    React.Children.forEach(children, (child) => {
      if (!React.isValidElement(child)) return;
      const v: string = child.props.value ?? child.props.children;
      map[v] = child.props.children;
    });
    return map;
  }, [children, optionsProp]);

  const [selectedValue, setSelectedValue] = useControllableState<string>({
    value,
    defaultValue,
  });

  const [filterQuery, setFilterQuery] = React.useState("");

  React.useEffect(() => {
    if (!dropdownOpen) setFilterQuery("");
  }, [dropdownOpen]);

  const fireChange = React.useCallback(
    (nextValue: string, label: string) => {
      if (!optionsRef.current) return;
      const target = Object.create(optionsRef.current);
      target.value = nextValue;
      target.name = name;
      target.selectedOptions = nextValue
        ? { value: nextValue, selected: true, textContent: label }
        : null;
      onChange?.({ target, type: "change" } as React.ChangeEvent<HTMLSelectElement>);
    },
    [name, onChange],
  );

  const makeClickHandler = React.useCallback(
    (value: string, label: string) => () => {
      setSelectedValue(value);
      setFilterQuery("");
      setDropdownOpen(false);
      fireChange(value, label);
    },
    [setSelectedValue, setDropdownOpen, fireChange],
  );

  const optionsFromProp = useMemo(
    () =>
      (optionsProp ?? []).map(({ value, label }) => (
        <PktsInputOption
          key={value}
          value={value}
          selected={selectedValue === value}
          onClick={makeClickHandler(value, label)}
        >
          {label}
        </PktsInputOption>
      )),
    [optionsProp, selectedValue, makeClickHandler],
  );

  const optionsFromChildren = React.useMemo(
    () =>
      React.Children.map(children, (child) => {
        if (
          !React.isValidElement(child) ||
          // @ts-ignore
          child.type?.displayName !== "PktsInputOption"
        )
          return;

        const value = child.props.value ?? child.props.children;
        return React.cloneElement(child as React.ReactElement<any>, {
          selected: selectedValue === value,
          value,
          onClick: makeClickHandler(value, child.props.children),
        });
      }) ?? [],
    [children, selectedValue, makeClickHandler],
  );

  const options = useMemo(
    () => [...optionsFromProp, ...optionsFromChildren],
    [optionsFromProp, optionsFromChildren],
  );

  const filteredOptions = useMemo(() => {
    if (!filterQuery) return options;
    const token = filterQuery.toLowerCase();
    return options.filter((opt) =>
      (opt.props.value ?? "").toLowerCase().includes(token),
    );
  }, [options, filterQuery]);

  const hasSelection = Boolean(selectedValue);

  const handleActionMouseDown = (e: React.MouseEvent) => {
    // Prevent usePopupState from seeing this mousedown so the action
    // button can fully control open/close state via its click handler.
    e.stopPropagation();
  };

  const handleActionClick = () => {
    if (hasSelection) {
      setSelectedValue("");
      setFilterQuery("");
      setDropdownOpen(true);
      inputRef.current?.focus();
      fireChange("", "");
    } else if (dropdownOpen) {
      setDropdownOpen(false);
    } else {
      setDropdownOpen(true);
      inputRef.current?.focus();
    }
  };

  return (
    <div
      className={clsx(
        "pkts-input-select",
        variant && `pkts-${variant}`,
        error && "pkts-error",
        disabled && "pkts-disabled",
        className,
      )}
      aria-disabled={disabled}
    >
      <div ref={anchorRef} className="pkts-input-select-input-box">
        <input
          ref={inputRef}
          type="search"
          className="pkts-input-select-search"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={dropdownOpen}
          autoComplete="off"
          disabled={disabled}
          placeholder={placeholder}
          value={dropdownOpen ? filterQuery : (valueToText[selectedValue] ?? "")}
          onChange={(e) => setFilterQuery(e.target.value)}
        />

        <button
          type="button"
          className="pkts-input-select-action"
          aria-label={
            hasSelection
              ? "Clear selection"
              : dropdownOpen
                ? "Hide options"
                : "Show options"
          }
          disabled={disabled}
          onMouseDown={handleActionMouseDown}
          onClick={handleActionClick}
        >
          {hasSelection ? (
            <X aria-hidden="true" />
          ) : (
            <ChevronDown aria-hidden="true" />
          )}
        </button>
      </div>

      <input type="hidden" name={name} value={selectedValue ?? ""} />

      {!disabled && dropdownOpen && (
        <div
          ref={optionsRef}
          role="listbox"
          aria-label="Input Select Options"
          className="pkts-input-select-dropdown pkts-open"
        >
          {filteredOptions.length === 0 ? (
            <span className="pkts-input-select-no-options">
              No options available.
            </span>
          ) : (
            filteredOptions
          )}
        </div>
      )}
    </div>
  );
}

PktsInputSelect.displayName = "PktsInputSelect";

export default PktsInputSelect;
