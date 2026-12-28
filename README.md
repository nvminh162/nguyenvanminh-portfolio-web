<div align="center">

# Nguyen Van Minh · @nvminh162

[![Live Demo](https://img.shields.io/badge/Live%20Demo-nvminh162.id.vn-6142ff?style=for-the-badge&logo=vercel&logoColor=white)](https://nvminh162.id.vn)
[![Next.js](https://img.shields.io/badge/Next.js-16.2.2-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-007acc?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-38bdf8?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

</div>

[Visit the portfolio](https://nvminh162.id.vn/) to explore my [profile](https://nvminh162.id.vn/#summary), [skills](https://nvminh162.id.vn/#skills) and [projects](https://nvminh162.id.vn/#projects), view my [CV](https://nvminh162.id.vn/#resume) or [get in touch](https://nvminh162.id.vn/#collaborate).

## Getting Started

Use npm and Node.js 22.18 or later for development and tests. The test suite imports TypeScript directly through Node's built-in type stripping.

```bash
git clone https://github.com/nvminh162/nguyenvanminh-portfolio-web.git
cd nguyenvanminh-portfolio-web
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The homepage works without email credentials.

### Contact email

To send messages, copy [.env.example](.env.example) to `.env.local`, fill in the following variables and restart the dev server. Set the same variables in the deployment environment. Keep the API key out of version control.

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Resend API key with sending access |
| `RESEND_FROM_EMAIL` | Sender address on a verified domain |
| `CONTACT_TO` | Inbox for collaboration requests |

### Checks and production preview

| Command | Purpose |
| --- | --- |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Check TypeScript without emitting files |
| `npm test` | Run the Node.js tests in [tests/](tests/) |
| `npm run test:browser` | Run [Playwright checks](docs/performance/README.md#reproducing-the-checks) against the local server in Chrome |
| `npm run build` | Create the production build |
| `npm run start` | Serve the existing production build |
| `npm run preview` | Build and serve locally |

## Feature documentation

The [feature guides](docs/README.md) describe how the site works and link to the implementation.

- **Navigation.** The header links to eight homepage sections. The [interactive NVM logo](docs/theme/README.md#interactive-nvm-logo) returns to the top. Scrolling updates the URL hash so visitors can share a section directly.
- **[Interactive Earth](docs/earth/README.md).** Rotate the globe in Contact to explore the world and check the time in Vietnam. A paper plane flies to Vietnam after a successful message.
- **[My Workspace](docs/workspace/README.md).** Take a [room tour](docs/workspace/README.md#room-tour), pet the kitten or use the [Focus timer](docs/workspace/README.md#focus). Collect six [badges](docs/workspace/README.md#badges). Start MinhOS on the Mac Studio, edit code on the [MacBook](docs/workspace/README.md#macbook) or try simulated Face ID, Control Center and lock screen notifications on the [iPhone](docs/workspace/README.md#phone). All three share wallpaper, music, colour mode and season. The window reflects [current weather in Ho Chi Minh City](docs/workspace/README.md#weather).
- **Skills.** Drag the [Skill Universe](docs/skills/README.md) to rotate ten planets around the NVM logo. Select a technology to see the projects that use it. The full skills list follows the map.
- **Music.** Select the header speaker to play [Hello Vietnam](docs/music/README.md) and open the volume and playback controls. Music starts off with the volume set to 50%.
- **Developer mode.** Type `minh` on the homepage or tap the NVM logo five times to explore [Minh’s Island](docs/developer-mode/README.md).
- **Motion.** Lenis handles smooth scrolling and GSAP ScrollTrigger drives the horizontal project gallery. The experimental [Warp Speed Scroll](docs/theme/README.md#warp-speed-scroll) background stretches stars into trails as the page moves.
- **Reactions.** Hold the right mouse button over an empty area, drag to an emoji and release for confetti, sound and a shockwave.
- **Virtual pet.** [Pet the little ginger cat](docs/virtual-pet/README.md), try its seasonal charms or play Hello Vietnam to see it dance.
- **Themes.** The [colour toggle](docs/theme/README.md) and [seasonal calendar](docs/theme/README.md#choosing-a-season) work independently. Auto follows Vietnam time and displays the matching [portrait](public/assets/avatars/). Visitors can [preview an event](docs/theme/seasonal-themes.md#preview-urls) or select Default to see the `#OpenToWork` speech bubble.
- **CV.** React-PDF loads near the Resume section and displays the document with zoom controls. The download link uses the same PDF through a [Next.js rewrite](next.config.ts).
- **Contact.** The [contact route](src/app/api/contact/route.ts) validates messages with Zod and sends email through Resend.

## Project Structure

The site uses the Next.js App Router, React, TypeScript, Tailwind CSS, scoped CSS and Sass modules, and Radix UI primitives.

| Location | Responsibility |
| --- | --- |
| [src/app/layout.tsx](src/app/layout.tsx) | Metadata, providers and shared page layout |
| [src/app/page.tsx](src/app/page.tsx) | Homepage composition, canonical link and [structured data](docs/seo/README.md) |
| [src/components/sections/](src/components/sections/) | Hero, Summary, Skills, Projects, Resume, Collaborate, Contact and My Workspace |
| [src/components/section-hash-sync.tsx](src/components/section-hash-sync.tsx) | Keep the current section and URL hash in sync |
| [src/components/app-overlays.tsx](src/components/app-overlays.tsx) | Particle background, pointer and homepage overlays |
| [src/components/seasonal/](src/components/seasonal/) | Event catalogue, Vietnam calendar, selector and artwork |
| [src/components/radial-menu/](src/components/radial-menu/) | Reaction gestures and effects |
| [src/components/ui/](src/components/ui/) | Reusable UI controls |
| [src/hooks/](src/hooks/) | Shared browser and interaction hooks |
| [public/](public/) | Static assets, robots.txt and sitemap.xml |

## Updating content

| Content | Edit |
| --- | --- |
| Identity, page title and descriptions | [config.ts](src/data/config.ts) |
| Profile, education and research | [summary.ts](src/data/summary.ts) |
| Skills and tools | [skills.ts](src/data/skills.ts) |
| Project cards | [projects.ts](src/data/projects.ts) and [cover images](public/assets/projects/) |
| Contact links | [contact.tsx](src/data/contact.tsx) |
| NVM outline, portrait paths and CV filename | [assets.ts](src/data/assets.ts) |

## Project Showcase

| Project | Focus |
| --- | --- |
| [HomeSpace](https://github.com/orgs/homespace-platform/repositories) | Rental search and electronic leases |
| [Portfolio](https://github.com/nvminh162/nguyenvanminh-portfolio-web) | Interactive developer portfolio |
| [Aurora](https://github.com/nvminh162/aurora-hotel-management-system) | Hotel booking and management |
| [Chatly](https://github.com/nvminh162/chatly-social-platform) | Messaging and social feeds |
| [NexaTech](https://gitlab.com/software-architecture264301) | E-commerce platform |
| [Zolara](https://github.com/nvminh162/zolara-chat-platform) | Group messaging |
| [ShopeeFood](https://github.com/nvminh162/shopeefood-app) | Mobile food ordering |
| [Huong Bien 1](https://github.com/NguyenNguyen0/HuongBien) | Restaurant reservations and billing |
| [Huong Bien 2](https://github.com/NguyenNguyen0/HuongBien2) | Client-server restaurant management |

## Author

| Field | Value |
|---|---|
| **Full Name** | Nguyen Van Minh |
| **Handle** | @nvminh162 |
| **Website** | [nvminh162.id.vn](https://nvminh162.id.vn) |
| **Email** | [nvminh162@gmail.com](mailto:nvminh162@gmail.com) |
| **Phone** | [(VN) +84 353 999 798](tel:+84353999798) |
| **GitHub** | [github.com/nvminh162](https://github.com/nvminh162) |
| **LinkedIn** | [linkedin.com/in/nvminh162](https://www.linkedin.com/in/nvminh162) |
| **Facebook** | [facebook.com/nvminh162](https://www.facebook.com/nvminh162) |
| **Instagram** | [instagram.com/nvminh162](https://www.instagram.com/nvminh162) |
| **X / Twitter** | [x.com/nvminh162](https://x.com/nvminh162) |
| **Telegram** | [t.me/nvminh162](https://t.me/nvminh162) |
| **Zalo** | [zalo.me/0353999798](https://zalo.me/0353999798) |
| **WhatsApp** | [wa.me/84353999798](https://wa.me/84353999798) |
| **TikTok** | [tiktok.com/@nvminh162](https://www.tiktok.com/@nvminh162) |

---

© 2026 Van Minh. All rights reserved.
