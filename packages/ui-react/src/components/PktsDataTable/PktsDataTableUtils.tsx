import React from "react";
import { PktsIcon } from "../PktsIcon/PktsIcon";

/**
 * Get Icon
 *
 * return correct icon based on DataTableSortTypes type
 *
 * @param {string} type - DataTableSortTypes type
 * @returns {React.FunctionComponent}
 */
export const getSortIcon = (type: string) => {
  switch (type) {
    case "ASC":
      return <PktsIcon name="arrow-down-wide-narrow" size="control" />;
    case "DESC":
      return <PktsIcon name="arrow-up-narrow-wide" size="control" />;
    default:
      return <PktsIcon name="chevrons-up-down" size="control" />;
  }
};
