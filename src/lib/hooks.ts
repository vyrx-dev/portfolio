// Stable snapshot values so useSyncExternalStore can gate client-only state without a hydration mismatch.
export const emptySubscribe = () => () => {};
export const getClientSnapshot = () => true;
export const getServerSnapshot = () => false;
