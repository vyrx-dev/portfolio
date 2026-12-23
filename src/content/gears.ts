import type { ImageMetadata } from "astro";
import desktop1 from "../assets/desktop/desktop-1.png";
import desktop2 from "../assets/desktop/desktop-2.png";
import desktop3 from "../assets/desktop/desktop-3.png";

export const desktopScreenshots: ImageMetadata[] = [desktop1, desktop2, desktop3];

export interface GearItem {
  key: string;
  value: string;
  url?: string;
}

export interface GearCategory {
  name: string;
  items: GearItem[];
}

export const gearCategories: GearCategory[] = [
  {
    name: "hardware",
    items: [
      {
        key: "laptop",
        value: "asus vivobook pro 15",
        url: "https://www.flipkart.com/asus-vivobook-pro-15-creator-ryzen-5-hexa-core-5600h-8-gb-512-gb-ssd-windows-11-home-4-graphics-nvidia-geforce-rtx-2050-144-hz-m6500qf-hn522ws-gaming-laptop/p/itmb3fa5f59acd8a",
      },
      { key: "specs", value: "ryzen 5 5600h · 16gb · rtx 2050" },
      { key: "phone", value: "cmf phone 1" },
      {
        key: "testing phone",
        value: "redmi 9 prime (lineageos)",
        url: "https://www.flipkart.com/redmi-9-prime-matte-black-64-gb/p/itmeeb1764ec0fcf",
      },
      {
        key: "keyboard",
        value: "aula f75 (black)",
        url: "https://hardwarecorpus.in/products/aula-f75-75-wireless-gasket-mechanical-keyboard?_pos=1&_psq=aula+&_ss=e&_v=1.0&variant=50285314670895",
      },
      {
        key: "mouse",
        value: "amkette xs series flow",
        url: "https://dl.flipkart.com/s/Q9xBAxNNNN",
      },
      {
        key: "monitor",
        value: "acer EK220Q",
        url: "https://www.flipkart.com/acer-21-5-inch-full-hd-led-backlit-va-panel-monitor-ek220q/p/itm53fe18f0d4eaa",
      },
    ],
  },
  {
    name: "audio",
    items: [
      {
        key: "iems",
        value: "7hz x crinacle zero:2",
        url: "https://www.headphonezone.in/products/7hz-x-crinacle-zero-2?variant=43146099622076",
      },
      {
        key: "tws",
        value: "oneplus buds 4",
        url: "https://www.amazon.in/OnePlus-Real-time-Adaptive-Dual-Device-connectivity/dp/B0FCMPJQ1J",
      },
      {
        key: "dac",
        value: "audiocular spark",
        url: "https://conceptkart.com/products/audiocular-spark-hi-res-dac-dongle-cx31993-max-amp",
      },
      {
        key: "cable",
        value: "audiocular co3 8 core upgrade cable",
        url: "https://conceptkart.com/products/audiocular-c03-8-core-upgrade-cable-for-iem?variant=41739129126986",
      },
      { key: "music daemon", value: "mpd", url: "https://github.com/MusicPlayerDaemon/MPD" },
      { key: "music client", value: "rmpc", url: "https://rmpc.mierak.dev/" },
      { key: "equalizer", value: "easyeffects", url: "https://github.com/wwmm/easyeffects.git" },
      {
        key: "streaming (desktop)",
        value: "spotify (spicetify)",
        url: "https://open.spotify.com/user/r7n7kb5goi0nwnfhhwtr3j8sg",
      },
      { key: "streaming (mobile)", value: "apple music", url: "https://music.apple.com/" },
    ],
  },
  {
    name: "core",
    items: [
      { key: "operating system", value: "nixos", url: "https://nixos.org/" },
      { key: "window manager", value: "sway | niri" },
      { key: "terminal", value: "foot", url: "https://codeberg.org/dnkl/foot" },
      { key: "shell", value: "fish | starship" },
      { key: "font", value: "jetbrains mono nerd font" },
      { key: "editor", value: "neovim", url: "https://neovim.io/" },
    ],
  },
  {
    name: "cli",
    items: [
      { key: "multiplexer", value: "tmux", url: "https://github.com/tmux/tmux" },
      { key: "fuzzy finder", value: "fzf", url: "https://github.com/junegunn/fzf" },
      { key: "git", value: "lazygit", url: "https://github.com/jesseduffield/lazygit" },
      { key: "system monitor", value: "btop", url: "https://github.com/aristocratos/btop" },
      { key: "ai coding", value: "opencode", url: "https://opencode.ai/" },
      { key: "docker", value: "lazydocker", url: "https://github.com/jesseduffield/lazydocker" },
      { key: "phone mirror", value: "scrcpy", url: "https://scrcpy.org/" },
    ],
  },
  {
    name: "gui",
    items: [
      { key: "browser", value: "brave", url: "https://brave.com/" },
      { key: "messaging", value: "vesktop (vencord)", url: "https://vesktop.dev/" },
      { key: "games", value: "steam", url: "https://store.steampowered.com/" },
      { key: "app launcher", value: "fuzzel", url: "https://codeberg.org/dnkl/fuzzel" },
      { key: "notifications", value: "mako", url: "https://github.com/emersion/mako.git" },
      { key: "notes", value: "obsidian", url: "https://obsidian.md/" },
      { key: "file manager", value: "thunar", url: "https://gitlab.xfce.org/xfce/thunar" },
      { key: "flash cards", value: "anki", url: "https://ankiweb.net/" },
      { key: "file sharing", value: "localsend", url: "https://localsend.org/" },
      { key: "screen recording", value: "obs", url: "https://obsproject.com/" },
      { key: "login manager", value: "tuigreetd", url: "https://github.com/apognu/tuigreet" },
      { key: "bar", value: "waybar", url: "https://github.com/Alexays/Waybar.git" },
    ],
  },
  {
    name: "browser extensions",
    items: [
      {
        key: "password manager",
        value: "bitwarden",
        url: "https://chromewebstore.google.com/detail/bitwarden-password-manage/nngceckbapebfimnlniiiahkandclblb",
      },
      {
        key: "reader",
        value: "dark reader",
        url: "https://chromewebstore.google.com/detail/dark-reader/eimadpbcbfnmbkopoojfekhnkhdbieeh",
      },
      {
        key: "clipper",
        value: "obsidian web clipper",
        url: "https://chromewebstore.google.com/detail/obsidian-web-clipper/cnjifjpddelmedmihgijeibhnjfabmlf",
      },
      {
        key: "navigation",
        value: "vimium",
        url: "https://chromewebstore.google.com/detail/vimium/dbepggeogbaibhgnhhndojpepiihcmeb",
      },
      {
        key: "vpn",
        value: "windscribe",
        url: "https://chromewebstore.google.com/detail/windscribe-free-proxy-and/hnmpcagpplmpfojmgmnngilcnanddlhb",
      },
    ],
  },
];
