import { MenuCloseContext } from "#/contexts/MenuCloseContext.ts";
import { useContext } from "react";

export function useMenuClose() {
  const close = useContext(MenuCloseContext);
  if (!close) {
    throw new Error(
      "useMenuClose must be used inside MenuCloseContext.Provider",
    );
  }
  return close; 
}
