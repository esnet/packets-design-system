import React, { KeyboardEventHandler, useMemo } from "react";

import { boldTokenInString } from "./utils";
import clsx from "clsx";
import useControllableState from "../../lib/hooks/useControllableState";
import usePopupState from "../../lib/hooks/usePopupState";
import { PktsInputSelectMultiProps } from "./PktsInputSelectMulti.types";
import { ChevronDown, ChevronUp } from "lucide-react";
import PktsChip from "../PktsChip";
import PktsChipGroup from "../PktsChipGroup";
import PktsInputSelectOption from "../PktsInputSelectOption";

/**
 * Input Multi Select Component.
 *
 * This component mimics HTML select with multi-select capability, and can be controlled or uncontrolled.
 * For single select with a simpler interface, see `PktsInputSelect`.
 *
 * Underneath the hood, no select tag or option tags are used, but rather a div with a popup containing buttons,
 * utilizing a synthetic select change event that is passed to the `onChange` handler.
 * The synthetic event ONLY includes the target (the equivalent of the select element),
 * which includes the `selectedOptions` attribute, and the event type ("change").
 *
 * This component differs from the HTML select element (and from `PktsInputSelect`) because it manages the value as a list of values,
 * rather than a singular one. For reference, `PktsInputSelect`'s value is `string`, while this component is `string[]`.
 *
 * @param {PktsInputSelectMultiProps} props
 * @returns {React.ReactElement}
 */
export function PktsInputSelectMulti({
  variant = "primary",
  error = false,
  disabled = false,
  className,
  placeholder = "Select an option",
  multi = true,
  name,
  value,
  defaultValue = [],
  onChange,
  onSearchChange,
  loading = false,
  options: optionsProp,
  children,
}: PktsInputSelectMultiProps) {
  /*
   * PktsInputSelectMulti is composed of three parts (ordered by visual top to bottom appearance)
   * 1) The currently selected options
   * 2) The input for searching through options
   * 3) The dropdown for the (filtered) options, to be selected
   */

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

  // 1) state relating to currently selected options
  const [selectedValues, setSelectedValues] = useControllableState<string[]>({
    value,
    defaultValue,
  });

  const onClickFactory = React.useCallback(
    (value: string) => (e: React.MouseEvent) => {
      e.preventDefault();
      if (multi) inputSearchRef.current?.focus();
      else setDropdownOpen(false);

      let nextSelectedValues = selectedValues.filter(
        (selectedValue) => value !== selectedValue,
      );
      if (nextSelectedValues.length === selectedValues.length) {
        nextSelectedValues = multi ? [...nextSelectedValues, value] : [value];
      }
      setSelectedValues(nextSelectedValues);

      const target = Object.create(optionsRef.current ?? {});
      target.value = nextSelectedValues;
      target.name = name;
      target.selectedOptions = nextSelectedValues.map((value) => ({
        value,
        selected: true,
        textContent: valueToText[value],
      }));
      const syntheticEvent = {
        target: target,
        type: "change",
      } as React.ChangeEvent<HTMLSelectElement>;
      onChange?.(syntheticEvent);
    },
    [selectedValues, setSelectedValues, name, valueToText, onChange],
  );

  const selectedOptionsChips = useMemo(() => {
    if (!selectedValues || selectedValues.length === 0) return undefined;
    const chips = selectedValues.map((selectedValue) => (
      <PktsChip
        onDelete={onClickFactory(selectedValue)}
        rounded={false}
        disabled={disabled}
        key={`multi-select-${name ?? "name"}-option-${selectedValue}`}
      >
        {valueToText[selectedValue] ?? selectedValue}
      </PktsChip>
    ));
    return (
      <PktsChipGroup className="pkts-input-select-multi-selected-wrapper">
        {chips}
      </PktsChipGroup>
    );
  }, [selectedValues, name, valueToText, onClickFactory]);

  // 2) state relating to the search feature
  const [search, setSearch] = React.useState("");
  const inputSearchRef = React.useRef<HTMLInputElement | null>(null);

  const onSearchKeyDown: KeyboardEventHandler = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
    }
    if (e.key === "Backspace" && search.length === 0) {
      setSelectedValues((prev) => prev.slice(0, -1));
    }
  };

  // 3) dropdown related component to show searched options
  const anchorRef = React.useRef<HTMLDivElement>(null);
  const optionsRef = React.useRef<HTMLDivElement>(null);
  const [dropdownOpen, setDropdownOpen] = usePopupState(
    anchorRef,
    optionsRef,
    false,
    "active",
  );

  const optionsFromProp = useMemo(
    () =>
      (optionsProp ?? []).map(({ value, label }) => (
        <PktsInputSelectOption
          key={`multi-select-opt-${value}`}
          value={value}
          selected={selectedValues.includes(value)}
          onClick={onClickFactory(value)}
          showIcon
        >
          {boldTokenInString(label, search.toLowerCase())}
        </PktsInputSelectOption>
      )),
    [optionsProp, selectedValues, search, onClickFactory],
  );

  const optionsFromChildren = React.useMemo(
    () =>
      React.Children.map(children, (child) => {
        if (
          !React.isValidElement(child) ||
          // @ts-ignore
          child.type?.displayName !== "PktsInputSelectOption"
        )
          return;

        const value = child.props.value ?? child.props.children;
        return React.cloneElement(child as React.ReactElement<any>, {
          selected: selectedValues.includes(value),
          value,
          children: boldTokenInString(
            child.props.children,
            search.toLowerCase(),
          ),
          onClick: onClickFactory(value),
          showIcon: true,
        });
      }) ?? [],
    [children, selectedValues, search, onClickFactory],
  );

  const options = useMemo(
    () => [...optionsFromProp, ...optionsFromChildren],
    [optionsFromProp, optionsFromChildren],
  );

  const searchedDropdownOptions = useMemo(() => {
    const token = search.toLowerCase().trim();
    if (!token) return options;

    return options.filter((option) => {
      return option.props.value.toLowerCase().includes(token);
    });
  }, [search, options]);

  const resultsInfo = useMemo(() => {
    if (loading) return "Loading...";
    if (options.length === 0) return "No results available.";
    if (search === "")
      return "Showing all results. Type in the input above to search results.";

    return (
      <>
        <strong>{searchedDropdownOptions.length}</strong> results for &quot;
        <strong>{search}</strong>
        &quot;
      </>
    );
  }, [options, search, loading]);

  return (
    <div
      className={clsx(
        "pkts-input-select-multi",
        variant && `pkts-${variant}`,
        error && "pkts-error",
        disabled && "pkts-disabled",
        className,
      )}
      aria-disabled={disabled}
    >
      <div
        ref={anchorRef}
        aria-haspopup="listbox"
        aria-expanded={dropdownOpen}
        role="combobox"
        className="pkts-input-select-multi-input-box"
      >
        <div className="pkts-input-select-multi-options-wrapper">
          {/* Input for the search */}
          <input
            disabled={disabled}
            placeholder={
              dropdownOpen
                ? "Type to search for an option"
                : (placeholder ??
                  (multi ? "Select options" : "Select an option"))
            }
            type="text"
            onChange={(e) => {
              setSearch(e.target.value);
              onSearchChange?.(e);
            }}
            name={`${name}-search`}
            ref={inputSearchRef}
            value={search}
            onKeyDown={onSearchKeyDown}
            className={clsx(
              "pkts-input-select-multi-search",
              variant && `pkts-${variant}`,
              selectedValues.length === 0 && "pkts-no-options",
            )}
            autoComplete="off"
          />

          {selectedOptionsChips}

          {/* Hidden inputs for storing the values, making them accessible to FormData. */}
          {selectedValues.map((value) => (
            <input
              key={`multi-select-input-hidden-${value}`}
              type="hidden"
              style={{ display: "none" }}
              name={name}
              value={value}
            />
          ))}
        </div>

        {dropdownOpen ? (
          <ChevronUp
            className={clsx(
              "pkts-input-select-multi-dropdown-icon",
              variant && `pkts-${variant}`,
            )}
          />
        ) : (
          <ChevronDown
            className={clsx(
              "pkts-input-select-multi-dropdown-icon",
              variant && `pkts-${variant}`,
            )}
          />
        )}
      </div>

      {!disabled && dropdownOpen && (
        <div
          ref={optionsRef}
          role="listbox"
          aria-label="Multi Select Dropdown Options"
          aria-multiselectable="true"
          className="pkts-input-select-multi-dropdown pkts-open"
        >
          <span className="pkts-input-select-multi-result-info">
            {resultsInfo}
          </span>
          {loading ? null : (
            <div className="pkts-input-select-multi-dropdown-options">
              {searchedDropdownOptions}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

PktsInputSelectMulti.displayName = "PktsInputSelectMulti";

export default PktsInputSelectMulti;
