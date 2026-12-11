import { useCallback, useState } from "react";
import { LocationContext } from "./LocationContextBase";

export function LocationProvider({ children }) {
  const [location, setLocationState] = useState(null);

  const setLocation = useCallback((value) => {
    setLocationState(value);
  }, []);

  const clearLocation = useCallback(() => {
    setLocationState(null);
  }, []);

  return (
    <LocationContext.Provider value={{ location, setLocation, clearLocation }}>
      {children}
    </LocationContext.Provider>
  );
}
