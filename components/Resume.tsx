import { site } from "@/lib/site";
export function Resume() {
  return (
    <section className="dossier">
      <a
        href={site.cvPath}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Buka CV Julia dalam PDF"
      >
        <small>Curriculum vitae</small>
        <h2>{site.name}</h2>
        <p>{site.role}</p>
        <span>{site.location}</span>
        <span>PDF ↗</span>
      </a>
    </section>
  );
}
