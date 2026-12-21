import { ArrowRight, ExternalLink } from 'lucide-react';
import { Link } from 'react-router';
import adedamolaPhoto from '../assets/research-team/adedamola-akinpelu.jpg';
import oluadarePhoto from '../assets/research-team/caleb-oluwadare.png';
import abiriPhoto from '../assets/research-team/anthony-abiri.png';

const stack = ['PostgreSQL / PostGIS', 'Leaflet', 'React', 'Node.js', 'Express', 'TypeScript', 'Docker', 'AWS', 'Go (desktop)'];

const work = [
  'Collected and validated spatial and attribute data for land parcels, buildings, ownership, zoning and property details.',
  'Designed a relational geospatial data model: polygons for parcel boundaries, points for parcel and building locations, linked to ownership and building records.',
  'Stored and queried the data in PostgreSQL with PostGIS, behind a Node.js / Express API with authentication and authorisation.',
  'Built an interactive map interface with React and Leaflet, with search, query and form validation so bad data is caught at entry.',
  'Packaged the system with Docker and deployed it to an AWS server.',
];

const model = [
  { name: 'parcels', detail: 'Boundary polygon, centre point, computed area, land use, zoning, plan number and verification status.' },
  { name: 'owners', detail: 'Individuals, companies, families or government bodies.' },
  { name: 'ownerships', detail: 'Links owners to parcels with the title document. Past owners are kept as history.' },
  { name: 'buildings', detail: 'Point locations inside a parcel with use, storeys and year built.' },
  { name: 'users', detail: 'Surveyors and administrators. New surveyors wait for approval before they can add records.' },
];

const team = [
  {
    name: 'Akinpelu Adedamola Basit',
    role: 'Researcher · Project developer',
    image: adedamolaPhoto,
    imageAlt: 'Akinpelu Adedamola Basit',
    link: 'https://ng.linkedin.com/in/akinpelu-adedamola-8794721a6',
    linkLabel: 'View LinkedIn profile',
    linkIcon: ExternalLink,
    website: 'https://adedamola.site',
  },
  {
    name: 'Surv. A. O. Abiri',
    role: 'Lecturer I · Project supervisor',
    image: abiriPhoto,
    imageAlt: 'Surv. A. O. Abiri',
    link: 'https://svg.oauife.edu.ng/instructor/anthony-olatunbosun-abiri/',
    linkLabel: 'Department profile',
    linkIcon: ExternalLink,
  },
  {
    name: 'Dr. Caleb Olutayo Oluwadare',
    role: 'Ag. Head of Department',
    image: oluadarePhoto,
    imageAlt: 'Dr. Caleb Olutayo Oluwadare',
    link: 'https://svg.oauife.edu.ng/',
    linkLabel: 'Department profile',
    linkIcon: ExternalLink,
  },
];

export function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="eyebrow mb-3">Undergraduate research project · 2023</p>
      <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">
        Creation of a Web GIS for Land and Building Management
      </h1>
      <p className="mt-4 text-lg text-muted">Study area: Ife Central Local Government Area, Osun State, Nigeria.</p>
      <ul className="mt-6 flex flex-wrap gap-2">
        {stack.map((item) => (
          <li key={item} className="rounded-full border border-line bg-white px-3 py-1 text-xs font-medium">{item}</li>
        ))}
      </ul>

      <section className="mt-14">
        <h2 className="text-xl font-bold">The problem</h2>
        <p className="mt-3 leading-relaxed text-muted">
          Land information in many Surveyor General offices in Nigeria is still manual, scattered and hard to
          verify. Buyers cannot easily check whether a parcel is genuine, and land scams thrive on that gap.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-bold">What I did</h2>
        <ul className="mt-4 space-y-3">
          {work.map((item) => (
            <li key={item} className="flex gap-3 leading-relaxed text-muted">
              <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand-500" />
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14" aria-labelledby="research-team-heading">
        <p className="eyebrow mb-2">People behind the project</p>
        <h2 id="research-team-heading" className="text-xl font-bold">Research team</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {team.map(({ name, role, image, imageAlt, link, linkLabel, linkIcon: LinkIcon, website }) => (
            <article key={name} className="card overflow-hidden">
              <img src={image} alt={imageAlt} className="h-52 w-full bg-canvas object-cover object-center" loading="lazy" />
              <div className="p-4">
                <h3 className="font-bold">{name}</h3>
                <p className="mt-1 min-h-10 text-sm text-muted">{role}</p>
                <a href={link} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
                  <LinkIcon className="size-4" aria-hidden="true" /> {linkLabel}
                </a>
                {website && (
                  <a href={website} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
                    <ExternalLink className="size-4" aria-hidden="true" /> adedamola.site
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-bold">Data model</h2>
        <p className="mt-3 leading-relaxed text-muted">
          All geometry is stored in WGS 84 (EPSG:4326). Corner coordinates from survey plans can also be entered
          as eastings and northings on the Minna datum, UTM zone 31N (EPSG:26331), and are converted on entry.
        </p>
        <dl className="card mt-5 divide-y divide-line">
          {model.map((table) => (
            <div key={table.name} className="grid gap-1 p-4 sm:grid-cols-[140px_1fr]">
              <dt className="font-mono text-sm font-semibold text-brand-700">{table.name}</dt>
              <dd className="text-sm text-muted">{table.detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-bold">Validation at entry</h2>
        <ul className="mt-4 space-y-3 text-muted">
          <li className="flex gap-3"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent-500" />Boundaries must be valid polygons; lines that cross themselves are rejected.</li>
          <li className="flex gap-3"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent-500" />A new boundary cannot overlap a parcel that is already registered.</li>
          <li className="flex gap-3"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent-500" />Coordinates outside Osun State are rejected, which catches swapped latitude and longitude.</li>
          <li className="flex gap-3"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent-500" />Plan numbers are unique, and buildings must sit inside their parcel.</li>
          <li className="flex gap-3"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent-500" />Editing a verified record sends it back for verification.</li>
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-bold">What it showed</h2>
        <p className="mt-3 leading-relaxed text-muted">
          The project showed an end-to-end workflow for collecting, validating, storing, querying and visualising
          land and building information in the browser. It also showed where the real work is: keeping data
          current, controlling who can change it, and getting agencies to share it.
        </p>
      </section>

      <div className="mt-14 flex flex-wrap gap-3 border-t border-line pt-8">
        <Link to="/map" className="btn-primary">Explore the map <ArrowRight className="size-4" /></Link>
        <Link to="/verify" className="btn-outline">Verify a plan number</Link>
      </div>
    </article>
  );
}
