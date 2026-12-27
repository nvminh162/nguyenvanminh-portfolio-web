// The five rings share an angular speed to keep neighbouring labels apart.
export const orbits = [0.52, 0.64, 0.76, 0.88, 1];

export const planets = [
  { id: "java", name: "Java", group: "Languages", orbit: 0, color: "#ff7946", size: 0.94 },
  { id: "spring-boot", name: "Spring Boot", group: "Backend", orbit: 2, color: "#88da50", size: 1.05 },
  { id: "docker", name: "Docker", group: "DevOps", orbit: 4, color: "#429bff", size: 1.2 },
  { id: "react", name: "React", group: "Frontend", orbit: 1, color: "#44d9fb", size: 1.04 },
  { id: "fastapi", name: "FastAPI", group: "Backend", orbit: 2, color: "#22d5bc", size: 0.98 },
  { id: "nextjs", name: "Next.js", group: "Frontend", orbit: 1, color: "#d5dff4", size: 0.85 },
  { id: "mongodb", name: "MongoDB", group: "Databases", orbit: 3, color: "#2bd1a1", size: 0.93 },
  { id: "typescript", name: "TypeScript", group: "Languages", orbit: 0, color: "#4a9aff", size: 0.87 },
  { id: "nestjs", name: "NestJS", group: "Backend", orbit: 2, color: "#ff476e", size: 1 },
  { id: "postgresql", name: "PostgreSQL", group: "Databases", orbit: 3, color: "#758aff", size: 1.15 },
];

export function position(index: number, angle: number) {
  const phase = angle + index * 2 * Math.PI / planets.length + 0.21;
  const radius = orbits[planets[index].orbit];
  return { x: Math.cos(phase) * radius, y: Math.sin(phase) * radius };
}
