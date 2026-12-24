# Project preferences

When building websites in this repository, use these by default, without being asked:

- **GSAP** for animation, with ScrollTrigger for scroll-based effects. Already in `package.json`.
- **Lenis** for smooth scrolling, kept in step with ScrollTrigger. Already in `package.json`.
- **React Bits** (https://reactbits.dev) for ready-made animated components.
  It is not a single npm package: copy individual components into the project,
  along with whatever they depend on. They need a React project, which has not
  been set up here yet, so set up React when building the first site.
- **21st.dev** (https://21st.dev) for ready-made React UI sections such as heroes
  and pricing tables. Use the `21st` MCP server in `.mcp.json` to find them.
  Its API key must never be written into this repository.

## Setup

Run `npm install` at the start of a new session to restore the packages.

## Approved websites

When the user says they like and approve a website, add the features that are
unique to it to the list below, then commit the change. Do this without being
asked, but only after they have clearly approved the site.

- Record what made it distinctive: effects and the components behind them,
  layout, colors, fonts, tone. Skip anything already covered above.
- Keep each entry to a few lines, under the site's name and approval date.
- Treat entries as ideas to draw on for later sites, not as requirements.
- This repository may be public: leave out private or client details.

_No approved websites yet._
