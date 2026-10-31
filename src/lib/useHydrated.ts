import { useSyncExternalStore } from "react";

// Stable snapshot values so useSyncExternalStore can gate client-only state without a hydration mismatch.
const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export const useHydrated = () =>
  useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);
