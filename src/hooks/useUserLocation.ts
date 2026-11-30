import { useCallback, useEffect, useState } from "react";
import type { LatLng } from "../lib/distance";

// idle        – haven't asked yet
// loading     – waiting on the browser
// granted     – we have a location
// denied      – user said no (or blocked it earlier); the browser won't re-prompt
// unavailable – browser has no geolocation, or it timed out / failed
export type LocationStatus =
  | "idle"
  | "loading"
  | "granted"
  | "denied"
  | "unavailable";

export type LocationResult = {
  location: LatLng | null;
  status: LocationStatus;
};

export function useUserLocation({ requestOnMount = true } = {}) {
  const [location, setLocation] = useState<LatLng | null>(null);
  const [status, setStatus] = useState<LocationStatus>("idle");

  // Ask the browser for the user's location. Resolves with the location
  // (or null) and the status, so callers know right away what happened.
  const requestLocation = useCallback((): Promise<LocationResult> => {
    if (!("geolocation" in navigator)) {
      setStatus("unavailable");
      return Promise.resolve({ location: null, status: "unavailable" });
    }
    setStatus("loading");
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setLocation(loc);
          setStatus("granted");
          resolve({ location: loc, status: "granted" });
        },
        (err) => {
          const next: LocationStatus =
            err.code === err.PERMISSION_DENIED ? "denied" : "unavailable";
          setStatus(next);
          resolve({ location: null, status: next });
        },
        { timeout: 10000, maximumAge: 60000 }
      );
    });
  }, []);

  useEffect(() => {
    if (requestOnMount) {
      requestLocation();
      return;
    }

    // Not asking on open – but if the user already allowed location before,
    // get it quietly (no browser prompt), so they aren't asked again on every visit.
    let cancelled = false;
    navigator.permissions
      ?.query({ name: "geolocation" })
      .then((permission) => {
        if (!cancelled && permission.state === "granted") requestLocation();
      })
      .catch(() => {
        // Permissions API not supported – just wait until a distance option is picked.
      });
    return () => {
      cancelled = true;
    };
  }, [requestOnMount, requestLocation]);

  return { location, status, requestLocation };
}