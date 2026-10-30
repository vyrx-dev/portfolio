// shared snapshots for useSyncExternalStore client-only mounting guard
export const emptySubscribe = () => () => {};
export const getClientSnapshot = () => true;
export const getServerSnapshot = () => false;
