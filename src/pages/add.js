import { addStory } from "../api.js";
import { enablePickLocation } from "../map.js";

export function renderAdd(app) {
  const token = localStorage.getItem("token");
  if (!token) {
    location.hash = "/login";
    return;
  }

  app.innerHTML = `
    <section>
      <h1>Tambah Story</h1>

      <form id="addForm">
        <div>
          <label for="description">Deskripsi</label>
          <input
            id="description"
            name="description"
            type="text"
            required
          />
        </div>

        <div>
          <label for="photo">Foto</label>
          <input
            id="photo"
            name="photo"
            type="file"
            accept="image/*"
            required
          />
        </div>

        <h2>Pilih Lokasi</h2>
        <div
          id="map"
          class="map-box"
          style="height:300px;margin-bottom:16px;"
        ></div>

        <button type="submit">Kirim</button>
      </form>
    </section>
  `;

  let lat = null;
  let lon = null;

  enablePickLocation("map", (lt, ln) => {
    lat = lt;
    lon = ln;
  });

  document.getElementById("addForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("description", document.getElementById("description").value);
    formData.append("photo", document.getElementById("photo").files[0]);

    if (lat !== null && lon !== null) {
      formData.append("lat", lat);
      formData.append("lon", lon);
    }

    try {
      await addStory(token, formData);
      alert("Story berhasil ditambahkan");
      location.hash = "/home";
    } catch (err) {
      alert("Gagal menambahkan story");
      console.error(err);
    }
  });
}
