# Skill Universe

Open [Skills](http://127.0.0.1:3000/#skills) in the local preview. Ten planets orbit the NVM mark. Each ring represents one group of technologies.

| Orbit | Technologies |
| --- | --- |
| Languages | Java, TypeScript |
| Frontend | React, Next.js |
| Backend | Spring Boot, FastAPI, NestJS |
| Databases | PostgreSQL, MongoDB |
| DevOps | Docker |

Drag horizontally to rotate the map. Vertical swipes still scroll the page. Hover over a planet or focus it with Tab to pause the orbits and see the group and project count. Select the planet by click, tap, Enter or Space to bring it closer and list matching projects. Project links open in a new tab. Use **Back** or Escape to return. Escape restores focus to the selected planet.

**Reset orbits** restores the starting positions. Reduced motion disables automatic rotation and zoom animation while keeping manual rotation and selection available.

The planets sit directly on the page background. Orbit lines, labels and project details adapt to the current colour mode.

## Data and rendering

The [planet list](../../src/components/sections/skill-universe/planets.ts) defines each technology’s orbit, label, size and colour. Its ID must match an entry in the project’s `techIds` in [projects.ts](../../src/data/projects.ts). The [explorer](../../src/components/sections/skill-universe/index.tsx) derives counts, names and links from that list of projects. The shared angular speed keeps the labels separated.

The [Three.js renderer](../../src/components/sections/skill-universe/renderer.ts) loads near the section. It draws procedurally shaded spheres and rings on a transparent canvas. The planet buttons use the same positions and keep project navigation available with CSS shading when WebGL 2 is unavailable. The [full skills list](../../src/data/skills.ts) remains in the server-rendered page, including without JavaScript.
