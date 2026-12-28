import cv from "@/content/resume.json";
import { site } from "@/lib/site";

// The three-page CV is typeset as flowing text so phone readers can zoom and select it.
export function Resume() {
  const [email, phone, city] = cv.contact;
  return (
    <article className="dossier" tabIndex={0} aria-label="Curriculum vitae Julia">
      <header>
        <h2>{cv.name.toLowerCase()}</h2>
        <address>
          <a href={"mailto:" + email}>{email}</a>
          <a href={"https://wa.me/" + site.whatsapp}>{phone}</a>
          <span>{city}</span>
        </address>
      </header>
      <h3>Profil</h3>
      <p>{cv.profile}</p>
      <h3>Pendidikan</h3>
      <div className="cv-line">
        <strong>{cv.degree}</strong>
        <span>{cv.period}</span>
      </div>
      <p>{cv.gpa}</p>
      <h3>Pengalaman</h3>
      {cv.organizations.map((org) => (
        <section key={org.name}>
          <h4>{org.name}</h4>
          {org.roles.map((r) => (
            <div key={r.role}>
              <div className="cv-line">
                <b>{r.role}</b>
                <span>{r.period}</span>
              </div>
              <ul>
                {r.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
      <h3>Penghargaan</h3>
      {cv.awards.map((award) => (
        <section key={award.name}>
          <h4>{award.name}</h4>
          <p>{award.source}</p>
          <p>{award.text}</p>
        </section>
      ))}
      <h3>Keahlian</h3>
      {cv.skills.map(([label, values]) => (
        <p key={label}>
          <strong>{label}: </strong>
          {values}
        </p>
      ))}
      <h3>Sertifikasi &amp; Pelatihan</h3>
      {cv.certificates.map(([title, issuer]) => (
        <section key={title}>
          <h4>{title}</h4>
          <p>{issuer}</p>
        </section>
      ))}
      <a className="link" target="_blank" rel="noopener noreferrer" href={cv.portfolio}>
        {cv.portfolio}
      </a>
    </article>
  );
}
