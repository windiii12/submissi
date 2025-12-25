import L from "leaflet";
import "leaflet/dist/leaflet.css";
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";
import { getStories } from "./api.js";


delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: icon,
  shadowUrl: iconShadow,
});

export function showStoriesOnMap(token, mapId) {
  const map = L.map(mapId).setView([-2.5489, 118.0149], 5);

  const baseLayer = L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    { attribution: "© OpenStreetMap" }
  ).addTo(map);

  const darkLayer = L.tileLayer(
    "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    { attribution: "© CARTO" }
  );

  L.control.layers(
    { OpenStreetMap: baseLayer, Dark: darkLayer },
    null
  ).addTo(map);


  getStories(token).then((stories) => {
    stories.forEach((story) => {
      if (story.lat && story.lon) {
        L.marker([story.lat, story.lon])
          .addTo(map)
          .bindPopup(`
            <strong>${story.name}</strong><br>
            ${story.description}<br>
            <small>${new Date(story.createdAt).toLocaleString()}</small>
          `);
      }
    });
  });
}

export function enablePickLocation(mapId, callback) {
  const map = L.map(mapId).setView([-2.5489, 118.0149], 5);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap",
  }).addTo(map);

  let marker;
  map.on("click", (e) => {
    const { lat, lng } = e.latlng;
    if (marker) map.removeLayer(marker);
    marker = L.marker([lat, lng]).addTo(map);
    callback(lat, lng);
  });
}
