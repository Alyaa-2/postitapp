
export const team = [
  { name: "Miysaa Ali Al-Naqbi", role: "Frontend Developer", contrib: "React components, Redux Toolkit, UI design" },
  { name: "Salma Khalifa Al-Kaabi ", role: "Backend Developer", contrib: "Express API, validation, authentication" },
  { name: "Alya Obaid Al-Qaidi", role: "Database Designer & DevOps", contrib: "MongoDB schemas, Docker, deployment on Render" },
];

export const references = [
  "Subramanian, V. (2019). Pro MERN Stack: Full Stack Web App Development with Mongo, Express, React, and Node. Apress. ISBN 9781484243916",
  "Hoque, S. Full-Stack React Projects: Learn MERN stack development by building modern web apps using MongoDB, Express, React, and Node.js (2nd ed.). Packt",
  "React Documentation — reactjs.org",
  "W3Schools JavaScript and React tutorials — w3schools.com",
  "Node.js Documentation — nodejs.org",
  "Visual Studio Code — code.visualstudio.com",
  "Bootstrap — getbootstrap.com",
  "Reactstrap — reactstrap.github.io",
  "MongoDB Documentation — mongodb.com",
  "Redux Toolkit Essentials — redux.js.org/tutorials/essentials/part-2-app-structure",
  "Leaflet.js and React Leaflet (interactive maps) — leafletjs.com, react-leaflet.js.org",
  "OpenStreetMap (map tiles) — openstreetmap.org",
  "MDN Web Docs (HTML/CSS/JS, Geolocation API) — developer.mozilla.org",
];

const Developers = () => (
  <>
    <h1 className="lf-title">Meet the Team</h1>
    <p className="lf-sub">The students behind Campus Lost &amp; Found.</p>

    <div className="lf-devs">
      {team.map((dev) => (
        <div className="lf-dev" key={dev.name}>
          <div className="lf-avatar">{dev.name[0]}</div>
          <h3>{dev.name}</h3>
          <p className="role">{dev.role}</p>
          <p className="contrib">{dev.contrib}</p>
        </div>
      ))}
    </div>

    <div className="lf-refs">
      <h3>References</h3>
      <ul>
        {references.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </div>
  </>
);

export default Developers;
