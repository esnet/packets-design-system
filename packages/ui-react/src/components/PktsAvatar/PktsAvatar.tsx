import * as React from "react";
import { PktsAvatarProps } from "./PktsAvatar.types";
import clsx from "clsx";

/**
 * ESAvatar Component
 *
 * Wrapper around an image element with preset sizes, styles,
 * as well as a fallback label (the first two letters of the alt prop) with different background colors in case no src is specified or valid.
 *
 * @param {PktsAvatarProps} props
 * @returns {React.ReactElement}
 */
const PktsAvatar: React.FC<PktsAvatarProps> = ({
  alt = "avatar",
  size = "medium",
  variant,
  src,
  srcSet,
  hoverable,
  className,
  ...props
}) => {
  const [error, setError] = React.useState(false);

  const hasImageSrc = !!src || !!srcSet;

  const fallbackLabel = React.useMemo(() => {
    return alt.slice(0, 2);
  }, [alt]);

  // in the event of an error, render the fallback label
  const onError = (event: any) => {
    console.error(
      `ESAvatar::${event?.type}`,
      `Image ${src || srcSet} failed to load`,
    );
    setError(true);
    props.onError?.(event);
  };

  return (
    <div
      className={clsx(
        "pkts-avatar",
        `pkts-${size}`,
        size === "small" && "compact",
        (size === "medium" || !size) && "default",
        size === "large" && "comfortable",
        error && "broken-image",
        hoverable && "hoverable",
        variant && `pkts-${variant}`,
        className,
      )}
    >
      {hasImageSrc && (
        <img alt={alt} src={src} srcSet={srcSet} onError={onError} {...props} />
      )}
      {(!hasImageSrc || !!error) && (
        size === "large" ? <h4>{fallbackLabel}</h4>
        : size === "small" ? <h6>{fallbackLabel}</h6>
        : <h5>{fallbackLabel}</h5>
      )}
    </div>
  );
};

PktsAvatar.displayName = "PktsAvatar";

export default PktsAvatar;
