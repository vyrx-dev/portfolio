type Rating = 0 | 0.5 | 1 | 1.5 | 2 | 2.5 | 3 | 3.5 | 4 | 4.5 | 5;

type Entry = { title: string } & (
  | { author: string; rating: Rating }
  | { kind: "Movie" | "TV show"; rating: Rating }
  | { artist: string; album?: string }
  | { kind: string; url: string }
  | { note: string }
);

export interface PersonalPage {
  slug: string;
  title: string;
  intro: string;
  samples?: boolean;
  entries: Entry[];
}

// Remove each page's samples flag once you've filled in your own list.
export const personalPages: PersonalPage[] = [
  {
    slug: "milestones",
    title: "Milestones",
    intro: "A few things I’m glad I did, in no particular order.",
    entries: [
      {
        title: "Maintained LineageOS builds for the Redmi 9",
        note: "It started with trying to speed up my mom’s old phone.",
      },
      {
        title: "Taught Linux and Git at a workshop",
        note: "From installing Linux on a second-hand laptop to teaching it.",
      },
      {
        title: "Taught chess at school",
        note: "I came second or third in school tournaments. Never first.",
      },
    ],
  },
  {
    slug: "reading",
    title: "Reading",
    intro: "A little shelf for the books I’ve finished. Audiobooks count too.",
    samples: true,
    entries: [
      { title: "The Left Hand of Darkness", author: "Ursula K. Le Guin", rating: 4.5 },
      { title: "Project Hail Mary", author: "Andy Weir", rating: 4 },
      { title: "The Pragmatic Programmer", author: "David Thomas and Andrew Hunt", rating: 3.5 },
    ],
  },
  {
    slug: "watchlist",
    title: "Watchlist",
    intro:
      "Only movies and shows I’ve enjoyed make it here. A low rating can still mean I had a great time. Sometimes the plot has holes and I’m too busy having fun to care.",
    samples: true,
    entries: [
      { title: "Cowboy Bebop", kind: "TV show", rating: 4.5 },
      { title: "Whiplash", kind: "Movie", rating: 4 },
      { title: "Pacific Rim", kind: "Movie", rating: 3.5 },
    ],
  },
  {
    slug: "music",
    title: "Music",
    intro:
      "These are some of my favourite tracks. Spoiler: I’m a huge nu-metal and jazz fan, but my taste is pretty flexible. I’m more of a beats and vibes person than a lyrics person.",
    samples: true,
    entries: [
      { title: "Papercut", artist: "Linkin Park", album: "Hybrid Theory" },
      { title: "Take Five", artist: "The Dave Brubeck Quartet", album: "Time Out" },
      { title: "Digital Bath", artist: "Deftones", album: "White Pony" },
    ],
  },
  {
    slug: "links",
    title: "Links",
    intro:
      "I saved these for myself so I wouldn’t have to dig through my browser history again. Maybe you’ll find something useful here too.",
    samples: true,
    entries: [
      { title: "Go Time", kind: "Podcast", url: "https://changelog.com/gotime" },
      {
        title: "The Art of Code",
        kind: "Video",
        url: "https://www.youtube.com/watch?v=6avJHaC3C2U",
      },
      { title: "Julia Evans", kind: "Blog", url: "https://jvns.ca/" },
      {
        title: "The Missing Semester of Your CS Education",
        kind: "Website",
        url: "https://missing.csail.mit.edu/",
      },
    ],
  },
];
