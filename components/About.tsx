import { site } from "@/lib/site";
import { journal } from "@/content/room";
import { Portrait } from "./Portrait";

export function About() {
  return (
    <section aria-labelledby="about-title" className="journal">
      <figure className="photo-page">
        <Portrait src="/julia.webp" alt="Julia memegang ijazah saat wisuda" width={563} />
        <figcaption>{site.location}</figcaption>
      </figure>
      <div className="leaf">
        <h2 id="about-title">{journal.title}</h2>
        {journal.paragraphs.map((text) => (
          <p key={text}>{text}</p>
        ))}
      </div>
      <div className="binding" aria-hidden="true">
        <svg
          viewBox="0 0 100 112"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        >
          <path d="M29 107C49 88 51 43 72 21M47 74 22 53M53 58 78 43M41 88 64 76M55 52 47 30" />
          <path d="M72 21Q71 8 86 4Q86 17 72 21ZM52 48Q30 35 39 11Q55 18 52 48ZM60 53Q67 30 93 35Q86 50 60 53ZM45 73Q20 68 10 37Q39 42 45 73ZM44 86Q55 61 85 69Q68 87 44 86ZM33 101Q8 97 5 75Q25 78 33 101Z" />
        </svg>
        {site.name}
      </div>
    </section>
  );
}
