import { getStories } from "../api.js";
import { saveFavorite } from "../indexeddb.js";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

/* ✅ FIX MARKER ICON */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

export async function renderHome(app) {
  const token = localStorage.getItem("token");
  if (!token) {
    location.hash = "/login";
    return;
  }

  app.innerHTML = `
  <section>
    <h1>Beranda</h1>
  </section>

  <section>
    <h2>Peta Cerita</h2>
    <div id="map" style="height:300px;margin-bottom:16px;"></div>
  </section>

  <section>
    <h2>Daftar Cerita</h2>
    <div id="storyList"></div>
  </section>

  <section>
    <button id="logoutBtn">Logout</button>
  </section>
`;


  /* LOGOUT */
  document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("token");
    location.hash = "/login";
  });

  const stories = await getStories(token);

  /* MAP */
  const map = L.map("map").setView([-6.2, 106.8], 5);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
  }).addTo(map);

  const list = document.getElementById("storyList");

  stories.forEach((s) => {
    /* MARKER */
    if (s.lat && s.lon) {
      const photoMarker = L.divIcon({
  html: `
    <img 
      src="${s.photoUrl}" 
      alt="${s.name}"
      style="
        width:40px;
        height:40px;
        border-radius:50%;
        object-fit:cover;
        border:2px solid #ff6b6b;
      "
    />
  `,
  className: "",
  iconSize: [40, 40],
});

L.marker([s.lat, s.lon], { icon: photoMarker })
  .addTo(map)
  .bindPopup(`
  <b>${s.name}</b><br>
  <img 
    src="${s.photoUrl}" 
    alt="Foto story oleh ${s.name}" 
    width="120"
  ><br>
  ${s.description}
`);


    }

    /* LIST */
    const item = document.createElement("article");
    item.innerHTML = `
      <h3>${s.name}</h3>
      <img src="${s.photoUrl}" alt="Foto ${s.name}" width="100%" />
      <p>${s.description}</p>
      <p><small>Dibuat: ${new Date(s.createdAt).toLocaleString()}</small></p>
      <button class="fav">❤️ Simpan</button>
      <hr>
    `;

    item.querySelector(".fav").addEventListener("click", () => {
      saveFavorite(s);
      alert("Disimpan ke Favorite");
    });

    list.appendChild(item);
  });

  /* PUSH */
  import("../push.js").then((m) => m.initPushButton());
}
