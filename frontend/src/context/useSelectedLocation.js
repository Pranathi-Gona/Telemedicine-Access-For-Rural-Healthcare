import { useContext } from "react";
import { LocationContext } from "./LocationContextBase";

export function useSelectedLocation() {
  const context = useContext(LocationContext);

  if (!context) {
    throw new Error("useSelectedLocation must be used within LocationProvider");
  }

  return context;
}
