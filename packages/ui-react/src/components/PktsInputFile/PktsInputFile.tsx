import clsx from "clsx";
import { Upload } from "lucide-react";
import React, {
  forwardRef,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import PktsButton from "../PktsButton";
import PktsIcon from "../PktsIcon";
import PktsIconButton from "../PktsIconButton";
import { type PktsInputFileProps } from "./PktsInputFile.types";

/**
 * File input with drag-and-drop zone or button-triggered selection.
 * Use `type="button"` for a compact inline trigger,
 * or `type="drop-zone"` (default) for a full drop target.
 */
const PktsInputFile = forwardRef<HTMLInputElement, PktsInputFileProps>(
  (
    {
      type = "drop-zone",
      variant = "default",
      label,
      className,
      showFilenames = true,
      maxFiles = Infinity,
      onChange,
      disabled,
      ...rest
    },
    ref,
  ) => {
    const internalRef = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => internalRef.current!, []);
    const [files, setFiles] = useState<FileList>();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
        if (e.target.files.length > maxFiles) return;
        setFiles(e.target.files);
      }
      onChange?.(e);
    };

    const filenames = useMemo(
      () =>
        Array.from(files ?? []).map(
          ({ name, lastModified }): [string, number] => [name, lastModified],
        ),
      [files],
    );

    const handleRemoveItem = (filename: string, fileLastModified: number) => {
      const dataTransfer = new DataTransfer();
      for (const file of Array.from(files ?? [])) {
        if (`${file.name}${file.lastModified}` !== `${filename}${fileLastModified}`) {
          dataTransfer.items.add(file);
        }
      }
      const input = internalRef.current;
      if (!input) return;
      input.files = dataTransfer.files;
      input.dispatchEvent(new Event("change", { bubbles: true }));
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const input = internalRef.current;
      if (!input || disabled || e.dataTransfer.files.length > maxFiles) return;
      input.files = e.dataTransfer.files;
      input.dispatchEvent(new Event("change", { bubbles: true }));
    };

    const maxLabel =
      maxFiles < Infinity
        ? ` (max ${maxFiles} file${maxFiles > 1 ? "s" : ""})`
        : "";

    const filenameList = showFilenames && (
      <div className="pkts-input-file-filenames">
        {!filenames.length ? (
          <div className="pkts-input-file-filename-item">
            No File Chosen{maxLabel}
          </div>
        ) : (
          filenames.map(([name, lastModified]) => (
            <div
              key={`${name}${lastModified}`}
              className="pkts-input-file-filename-item"
            >
              <span>{name}</span>
              <PktsIconButton
                size="badge"
                variant="simple"
                aria-label="Remove file"
                onClick={() => !disabled && handleRemoveItem(name, lastModified)}
              >
                <PktsIcon name="trash-2" />
              </PktsIconButton>
            </div>
          ))
        )}
      </div>
    );

    return (
      <div className={clsx("pkts-input-file-wrapper", type === "button" && className)}>
        <input
          className="pkts-input-file-hidden"
          type="file"
          ref={internalRef}
          onChange={handleChange}
          disabled={disabled}
          multiple={maxFiles > 1}
          {...rest}
        />
        {type === "button" ? (
          <div className="pkts-input-file-button-row">
            <PktsButton
              className="pkts-input-file-btn"
              variant={variant === "branded" ? "branded" : "tertiary"}
              disabled={disabled}
              onClick={() => internalRef.current?.click()}
            >
              <Upload size="1em" />
              {label ?? "Browse Files"}
            </PktsButton>
            {filenameList}
          </div>
        ) : (
          <>
            <div
              className={clsx(
                "pkts-input-file",
                variant,
                disabled && "pkts-disabled",
                className,
              )}
              onClick={() => !disabled && internalRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
            >
              <Upload />
              <span>
                {label ?? "Click to select files or drag and drop files here"}
              </span>
            </div>
            {filenameList}
          </>
        )}
      </div>
    );
  },
);

PktsInputFile.displayName = "PktsInputFile";

export default PktsInputFile;
