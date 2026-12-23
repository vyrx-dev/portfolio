import type { ImageMetadata } from "astro";
import setup from "../assets/photos/current-setup.webp";
import obar from "../assets/photos/obar-showcase.jpg";
import frame from "../assets/photos/framed-portrait.webp";
import desktop from "./blog/my-journey/desktop-setup.jpg";
import boxing from "./blog/my-journey/boxing.png";
import old from "./blog/my-journey/old-laptop-2.jpg";
import farewell from "./blog/my-journey/farewell-big.jpg";
import iems from "./blog/my-journey/iems.jpg";
import started from "./blog/my-journey/started-flutter.jpg";
import friend from "./blog/my-journey/friend-birthday-2.jpg";

export type Photo = {
  image: ImageMetadata;
  caption: string;
  alt: string;
  preview?: boolean;
  uncropped?: boolean;
};

export const photos: Photo[] = [
  {
    image: setup,
    caption: "My current setup",
    alt: "My laptop and vertical monitor under a desk lamp, with a keyboard and a copy of Learning Go.",
  },
  {
    image: obar,
    caption: "obar menus in progress",
    alt: "A grid of obar menus for audio, battery, GitHub activity, Wi-Fi and other desktop controls.",
    uncropped: true,
  },
  {
    image: frame,
    caption: "A gift from a friend",
    alt: "A framed sketch of me wearing glasses.",
  },
  {
    image: farewell,
    preview: true,
    caption: "Farewell",
    alt: "A large group of students in white shirts covered in signatures, sitting and standing together on grass.",
  },
  {
    image: iems,
    preview: true,
    caption: "In-ear monitors",
    alt: "In-ear monitors with braided cables beside a phone and their packaging on a light surface.",
  },
  {
    image: boxing,
    preview: true,
    caption: "Boxing",
    alt: "A person punching a heavy bag in a dim gym, in black and white.",
  },
  {
    image: friend,
    preview: true,
    caption: "A friend’s birthday",
    alt: "A group selfie of six friends smiling outdoors.",
  },
  {
    image: old,
    caption: "My old laptop",
    alt: "An HP laptop open to a blue desktop with a mountain wallpaper and an Applications menu.",
  },
  {
    image: desktop,
    caption: "My previous desk",
    alt: "A laptop showing a personal dashboard, a large monitor showing code, a tablet playing a show, a keyboard, headphones, speakers and a mouse on a desk.",
  },
  {
    image: started,
    caption: "Learning Flutter",
    alt: "A dark desk with a laptop showing a code editor, a monitor showing Dart documentation and a phone with a pink grid on a stand.",
  },
];
