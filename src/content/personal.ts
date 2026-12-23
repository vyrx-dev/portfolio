type Rating = 0 | 0.5 | 1 | 1.5 | 2 | 2.5 | 3 | 3.5 | 4 | 4.5 | 5;

type Entry = { title: string; detail?: string; url?: string; rating?: Rating };
type Section = {
  id: string;
  title: string;
  intro?: string;
} & ({ entries: Entry[] } | { goals: { title: string; done: boolean }[] });

export const archives: Section[] = [
  {
    id: "reading",
    title: "Books",
    intro: "Audiobooks count too.",
    entries: [
      { title: "The Little Prince", detail: "Antoine de Saint-Exupéry", rating: 5 },
      { title: "Dune", detail: "Frank Herbert · Audible", rating: 5 },
      { title: "The Palace of Illusions", detail: "Chitra Banerjee Divakaruni", rating: 5 },
      { title: "Revenge of the Sith", detail: "Matthew Stover · Audible", rating: 5 },
    ],
  },
  {
    id: "watchlist",
    title: "Movies & anime",
    intro: "I enjoyed everything on this list. Even a bad movie can be a good time.",
    entries: [
      { title: "La La Land", rating: 5 },
      { title: "The Godfather", rating: 5 },
      { title: "The Godfather Part II", rating: 5 },
      { title: "Dune: Part One", rating: 4.5 },
      { title: "Dune: Part Two", rating: 5 },
      { title: "Project Hail Mary", rating: 5 },
      { title: "Attack on Titan", rating: 5 },
      { title: "Your Lie in April", rating: 5 },
      { title: "Grand Blue", rating: 4 },
    ],
  },
  {
    id: "podcasts",
    title: "Podcasts",
    entries: [
      { title: "Backend Banter", url: "https://www.backendbanter.fm/", rating: 5 },
      {
        title: "The Retrievals",
        url: "https://podcasts.apple.com/us/podcast/the-retrievals/id1691599042",
        rating: 5,
      },
      {
        title: "The Stories of Mahabharata",
        url: "https://shows.acast.com/thestoriesofmahabharata",
        rating: 5,
      },
    ],
  },
  {
    id: "links",
    title: "Links",
    intro: "Things I saved so I wouldn’t have to dig through my browser history.",
    entries: [
      { title: "directoryyy.com", detail: "Website", url: "https://directoryyy.com/", rating: 5 },
      {
        title: "The Art of Code",
        detail: "Video",
        url: "https://www.youtube.com/watch?v=6avJHaC3C2U",
      },
      { title: "Julia Evans", detail: "Blog", url: "https://jvns.ca/" },
    ],
  },
  {
    id: "milestones",
    title: "Milestones",
    goals: [
      { title: "Win my first hackathon", done: false },
      { title: "100 kg Zercher squat", done: false },
      { title: "37.5 kg weighted pull-up", done: false },
      { title: "22.5 kg weighted dip", done: false },
      { title: "Reach 100+ WPM", done: false },
      { title: "Receive my first coffee donation", done: false },
      { title: "Receive 100 coffee donations", done: false },
      { title: "Get my first monthly sponsor", done: false },
      { title: "Reach 1,000 GitHub stars on a single project", done: false },
      { title: "Reach 1,000 followers on X", done: false },
      { title: "Reach 500 followers on GitHub", done: false },
      { title: "Land a high-paying job", done: false },
      { title: "Learn to swim", done: false },
      { title: "Go on a solo trip", done: false },
      { title: "Buy a gift for my parents", done: false },
    ],
  },
];
