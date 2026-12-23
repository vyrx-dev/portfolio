export const redirects = {
  "/resume": "/resume.pdf",
  "/reading": "/archives#reading",
  "/watchlist": "/archives#watchlist",
  "/links": "/archives#links",
  "/milestones": "/archives#milestones",
  "/music": "/archives",
};

for (const slug of ["reading", "watchlist", "links", "milestones", "music"]) {
  redirects[`/og/_${slug}.png`] = "/og/_archives.png";
}
