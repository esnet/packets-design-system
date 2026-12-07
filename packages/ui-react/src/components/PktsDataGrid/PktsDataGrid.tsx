import React, { FC, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  GridColumnDefinition,
  InteractionType,
  PktsDataGridProps,
} from "./PktsDataGrid.types";
import PktsDataTableSortIcon from "../PktsDataTable/PktsDataTableSortIcon";
import PktsInputText from "../PktsInputText";
import PktsInputNumber from "../PktsInputNumber";
import PktsInputEmail from "../PktsInputEmail";
import PktsInputPassword from "../PktsInputPassword";
import PktsInputSearch from "../PktsInputSearch";
import PktsInputSelect from "../PktsInputSelect";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type SortDirection = "ASC" | "DESC" | "NONE";
type Scope = { originalIndex: number; col: string } | null;

// ---------------------------------------------------------------------------
// Module-level helpers
// ---------------------------------------------------------------------------

function inScope(
  scope: Scope,
  originalIndex: number,
  col: string,
  type: InteractionType,
): boolean {
  if (!scope) return false;
  if (type === "cell")
    return scope.originalIndex === originalIndex && scope.col === col;
  if (type === "row") return scope.originalIndex === originalIndex;
  if (type === "column") return scope.col === col;
  return false;
}

function getSortedRows(
  data: Record<string, unknown>[],
  sortState: Record<string, SortDirection>,
): { row: Record<string, unknown>; originalIndex: number }[] {
  const indexed = data.map((row, i) => ({ row, originalIndex: i }));
  const sortCol = Object.keys(sortState).find((k) => sortState[k] !== "NONE");
  if (!sortCol) return indexed;
  return [...indexed].sort((a, b) => {
    const av = a.row[sortCol] as string | number;
    const bv = b.row[sortCol] as string | number;
    const dir = sortState[sortCol] === "ASC" ? 1 : -1;
    return av < bv ? -dir : av > bv ? dir : 0;
  });
}

// Map column type → React input component
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const INPUT_COMPONENTS: Record<string, React.ComponentType<any>> = {
  text: PktsInputText,
  number: PktsInputNumber,
  email: PktsInputEmail,
  password: PktsInputPassword,
  search: PktsInputSearch,
  select: PktsInputSelect,
};

function getInputComponent(
  type?: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): React.ComponentType<any> {
  return (type && INPUT_COMPONENTS[type]) || PktsInputText;
}

const variantClass: Record<string, string> = {
  branded: "pkts-branded",
  simple: "pkts-simple",
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const PktsDataGrid: FC<PktsDataGridProps> = ({
  data = [],
  columns = [],
  sortable = false,
  variant,
  interactionType = "cell",
  onChange,
}) => {
  const tableRef = useRef<HTMLTableElement>(null);

  const [sortState, setSortState] = useState<Record<string, SortDirection>>({});
  const [hover, setHover] = useState<Scope>(null);
  const [pressed, setPressed] = useState<Scope>(null);
  const [active, setActive] = useState<Scope>(null);
  const [editedValues, setEditedValues] = useState<
    Map<number, Record<string, string>>
  >(new Map());

  const sortedRows = useMemo(
    () => getSortedRows(data, sortState),
    [data, sortState],
  );

  // Clear edited values when data prop is replaced
  useEffect(() => {
    setEditedValues(new Map());
  }, [data]);

  // Dismiss active scope on outside click
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (tableRef.current && !tableRef.current.contains(e.target as Node)) {
        setActive(null);
      }
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  // Dismiss pressed on doc mouseup (handles releasing outside the grid)
  useEffect(() => {
    const onDocMouseUp = () => setPressed(null);
    document.addEventListener("mouseup", onDocMouseUp);
    return () => document.removeEventListener("mouseup", onDocMouseUp);
  }, []);

  // -------------------------------------------------------------------------
  // Delegated table-level handlers
  // -------------------------------------------------------------------------

  const getCell = useCallback(
    (target: EventTarget | null): Scope => {
      const td = (target as Element)?.closest?.(
        "td[data-col]",
      ) as HTMLElement | null;
      if (!td || !tableRef.current?.contains(td)) return null;
      const originalIndex = parseInt(td.dataset.originalIndex ?? "-1", 10);
      const col = td.dataset.col ?? "";
      if (isNaN(originalIndex) || !col) return null;
      return { originalIndex, col };
    },
    [],
  );

  const handleTableMouseOver = useCallback(
    (e: React.MouseEvent) => {
      const cell = getCell(e.target);
      if (cell) setHover(cell);
    },
    [getCell],
  );

  const handleTableMouseLeave = useCallback(() => setHover(null), []);

  const handleTableMouseDown = useCallback(
    (e: React.MouseEvent) => {
      const cell = getCell(e.target);
      if (cell) setPressed(cell);
    },
    [getCell],
  );

  const handleTableClick = useCallback(
    (e: React.MouseEvent) => {
      const cell = getCell(e.target);
      if (cell) setActive(cell);
    },
    [getCell],
  );

  const handleTableKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        setActive(null);
        return;
      }
      if (e.key === "Enter" || e.key === " ") {
        const cell = getCell(e.target);
        if (cell) {
          setActive(cell);
          e.preventDefault();
        }
      }
    },
    [getCell],
  );

  const handleSort = useCallback((colKey: string) => {
    setSortState((prev) => {
      const next: Record<string, SortDirection> = {};
      Object.keys(prev).forEach((k) => {
        next[k] = k === colKey ? prev[k] : "NONE";
      });
      next[colKey] =
        (prev[colKey] || "NONE") === "DESC" ? "ASC" : "DESC";
      return next;
    });
  }, []);

  const handleInputChange = useCallback(
    (
      originalIndex: number,
      col: string,
      e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
    ) => {
      const value = e.target?.value ?? "";
      setEditedValues((prev) => {
        const next = new Map(prev);
        next.set(originalIndex, { ...(next.get(originalIndex) ?? {}), [col]: value });
        return next;
      });
      onChange?.({ rowIndex: originalIndex, key: col, value });
    },
    [onChange],
  );

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  const tableClass = [
    "pkts-data-table",
    "pkts-data-grid",
    variant && variantClass[variant],
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <table
      ref={tableRef}
      className={tableClass}
      onMouseOver={handleTableMouseOver}
      onMouseLeave={handleTableMouseLeave}
      onMouseDown={handleTableMouseDown}
      onClick={handleTableClick}
      onKeyDown={handleTableKeyDown}
    >
      <thead>
        <tr>
          {columns.map((col) => {
            const dir = (sortState[col.key] || "NONE") as SortDirection;
            const isSortable = sortable && col.sortable !== false;
            const style: React.CSSProperties = col.width
              ? { width: col.width }
              : {};
            return (
              <th key={col.key} style={style}>
                <div
                  className="labelWrapper"
                  onClick={
                    isSortable
                      ? (e) => {
                          e.stopPropagation(); // prevent table click activating a cell
                          handleSort(col.key);
                        }
                      : undefined
                  }
                  style={isSortable ? { cursor: "pointer" } : undefined}
                >
                  {col.label}
                  {isSortable && <PktsDataTableSortIcon sortDirection={dir} />}
                </div>
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {sortedRows.map(({ row, originalIndex }) => (
          <tr key={originalIndex}>
            {columns.map((col) => {
              const isHover = inScope(hover, originalIndex, col.key, interactionType);
              const isPressed = inScope(pressed, originalIndex, col.key, interactionType);
              const isActive = inScope(active, originalIndex, col.key, interactionType);

              const editedVal = editedValues.get(originalIndex)?.[col.key];
              const value = String(editedVal ?? (row[col.key] ?? ""));

              const InputComponent = getInputComponent(col.type);
              const isSelect = col.type === "select";

              const inputProps: Record<string, unknown> = {
                value,
                onChange: (
                  e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
                ) => handleInputChange(originalIndex, col.key, e),
              };

              if (isSelect) {
                // PktsInputSelect uses disabled (no readOnly)
                inputProps.disabled = !isActive;
                inputProps.options = col.options ?? [];
              } else {
                inputProps.readOnly = !isActive;
              }

              return (
                <td
                  key={col.key}
                  data-parent={col.label}
                  data-original-index={originalIndex}
                  data-col={col.key}
                  {...(isHover ? { "data-hover": "" } : {})}
                  {...(isPressed ? { "data-pressed": "" } : {})}
                  {...(isActive ? { "data-active": "" } : {})}
                  tabIndex={0}
                >
                  <InputComponent {...inputProps} />
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

PktsDataGrid.displayName = "PktsDataGrid";

export default PktsDataGrid;
