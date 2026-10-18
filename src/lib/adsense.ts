// paste the ca-pub-… id from the adsense dashboard here after approval;
// ads stay completely off while this is empty.

export const ADSENSE_CLIENT = "";

export const adsEnabled = (client: string = ADSENSE_CLIENT): boolean =>
  client.length > 0 && client.startsWith("ca-pub-");
