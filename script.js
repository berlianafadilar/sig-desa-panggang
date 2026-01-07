// Initialize map (Pusat peta geser dikit ke area Pemuda/Panggang)
const map = L.map("map").setView([-6.592, 110.67], 16);

// Add tile layer
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "© OpenStreetMap contributors",
}).addTo(map);

// Variables
let isAddingLocation = false;
let pendingLocationCoords = null;

// Category configurations
const categoryConfig = {
  kantorDesa: { icon: "fas fa-building", color: "#1976d2" },
  sekolah: { icon: "fas fa-school", color: "#7b1fa2" },
  posyandu: { icon: "fas fa-plus-circle", color: "#e91e63" },
  masjid: { icon: "fas fa-mosque", color: "#388e3c" },
  jembatan: { icon: "fas fa-road", color: "#607d8b" },
  lahan: { icon: "fas fa-tree", color: "#2e7d32" },
};

// Layer groups
const layerGroups = {
  boundaries: L.layerGroup().addTo(map),
  facilities: L.layerGroup().addTo(map),
};

// Sample data
const locations = {
  kantorDesa: [
    { lat: -6.5891, lng: 110.6789, name: "Kantor Kecamatan Jepara" },
    { lat: -6.5905, lng: 110.6695, name: "Balai Desa Panggang" },
  ],
  sekolah: [
    { lat: -6.585, lng: 110.682, name: "SDN Jepara 1" },
    { lat: -6.59, lng: 110.677, name: "SMPN 1 Jepara" },
    { lat: -6.586, lng: 110.68, name: "SMAN 1 Jepara" },
  ],
  posyandu: [
    { lat: -6.587, lng: 110.679, name: "Posyandu Melati" },
    { lat: -6.591, lng: 110.678, name: "Posyandu Mawar" },
  ],
  masjid: [
    { lat: -6.592, lng: 110.675, name: "Masjid Agung Jepara" },
    { lat: -6.584, lng: 110.683, name: "Masjid Al-Ikhlas" },
  ],
  jembatan: [],
  lahan: [],
};

// Poligon Batas Kabupaten (Biru Putus-putus)
const kabupatenBoundary = L.polygon(
  [
    [-6.55, 110.64],
    [-6.55, 110.72],
    [-6.63, 110.72],
    [-6.63, 110.64],
    [-6.55, 110.64],
  ],
  {
    color: "blue",
    weight: 3,
    opacity: 0.6,
    fillOpacity: 0.05,
    dashArray: "10, 5",
  }
).addTo(layerGroups.boundaries);

// REVISI KOORDINAT (Geser Bawah & Perlebar Kanan)
// Utara: Jl. KH Soliki
// Selatan: Jl. Pemuda (Geser Bawah)
// Timur: Jl. Jepara-Mlonggo (Geser Kanan)
// Barat: Jl. Diponegoro
const panggangBoundary = L.polygon(
  [
    [-6.588, 110.666], // Pojok Kiri Atas (Simpang Diponegoro - KH Soliki)
    [-6.588, 110.674], // Pojok Kanan Atas (Simpang KH Soliki - Jepara Mlonggo) -> DIPERLEBAR KE KANAN
    [-6.596, 110.674], // Pojok Kanan Bawah (Simpang Jepara Mlonggo - Pemuda) -> DITARIK KE BAWAH
    [-6.596, 110.666], // Pojok Kiri Bawah (Simpang Pemuda - Diponegoro) -> DITARIK KE BAWAH
    [-6.588, 110.666], // Balik ke awal
  ],
  {
    color: "#d35400",
    weight: 2,
    opacity: 1,
    fillColor: "#e67e22",
    fillOpacity: 0.15,
    dashArray: "5, 10",
  }
);

// Popup Informasi
panggangBoundary.bindPopup(`
    <div style="text-align:center">
        <h4 style="margin-bottom:5px; color:#d35400;">Desa Panggang</h4>
        <p style="font-size:12px; line-height:1.5; text-align:left;">
            <b>Batas Wilayah:</b><br>
            ⬆️ Utara: Jl. Kyai Haji Soliki<br>
            ⬇️ Selatan: Jl. Pemuda<br>
            ➡️ Timur: Jl. Jepara-Mlonggo<br>
            ⬅️ Barat: Jl. Diponegoro
        </p>
    </div>
`);

// Marker layers storage
const markerLayers = {};

// Function Create markers
function createMarkers(type, data) {
  const config = categoryConfig[type];
  const markers = [];

  data.forEach((location, index) => {
    const marker = L.marker([location.lat, location.lng], {
      icon: L.divIcon({
        html: `<i class="${config.icon}" style="color: ${config.color}; font-size: 20px;"></i>`,
        iconSize: [20, 20],
        className: "custom-div-icon",
      }),
    });

    // Popup content with Delete button
    const popupContent = `
        <div style="text-align:center;">
            <b>${location.name}</b><br>
            <small>${location.description || ""}</small><br>
            <button onclick="hapusLokasi('${type}', ${index})" 
                style="background:#e74c3c; color:white; border:none; padding:4px 8px; border-radius:4px; margin-top:5px; cursor:pointer; font-size:11px;">
                <i class="fas fa-trash"></i> Hapus
            </button>
        </div>
    `;

    marker.bindPopup(popupContent);
    markers.push(marker);
  });

  markerLayers[type] = L.layerGroup(markers);
}

// Global Delete Function
window.hapusLokasi = function (type, index) {
  if (confirm("Yakin ingin menghapus lokasi ini?")) {
    locations[type].splice(index, 1);
    layerGroups.facilities.clearLayers();
    Object.keys(locations).forEach((key) => {
      createMarkers(key, locations[key]);
    });

    // Re-add active layers
    const controls = [
      "kantor-desa",
      "sekolah",
      "posyandu",
      "masjid",
      "jembatan",
      "lahan",
    ];
    controls.forEach((id) => {
      const checkbox = document.getElementById(id);
      let key = id === "kantor-desa" ? "kantorDesa" : id;
      if (checkbox && checkbox.checked && markerLayers[key]) {
        markerLayers[key].addTo(layerGroups.facilities);
      }
    });

    updateStatistics();
    alert("Data berhasil dihapus");
  }
};

// Initialize markers
Object.keys(locations).forEach((type) => {
  createMarkers(type, locations[type]);
});

// Update statistics
function updateStatistics() {
  const counts = {
    kantorDesa: locations.kantorDesa.length,
    sekolah: locations.sekolah.length,
    masjid: locations.masjid.length,
    posyandu: locations.posyandu.length,
    jembatan: locations.jembatan.length,
    lahan: locations.lahan.length,
  };

  try {
    document.getElementById("count-kantor").textContent = counts.kantorDesa;
  } catch (e) {}
  try {
    document.getElementById("count-sekolah").textContent = counts.sekolah;
  } catch (e) {}
  try {
    document.getElementById("count-masjid").textContent = counts.masjid;
  } catch (e) {}
  try {
    document.getElementById("count-posyandu").textContent = counts.posyandu;
  } catch (e) {}
  try {
    document.getElementById("count-jembatan").textContent = counts.jembatan;
  } catch (e) {}
  try {
    document.getElementById("count-lahan").textContent = counts.lahan;
  } catch (e) {}

  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  document.getElementById("total-count").textContent = total;
}

// Map click handler
function onMapClick(e) {
  if (isAddingLocation) {
    pendingLocationCoords = e.latlng;
    document.getElementById("addLocationModal").style.display = "block";
    document.getElementById("locationName").focus();
  }
}

// Add new location Logic
function addNewLocation() {
  const name = document.getElementById("locationName").value;
  const category = document.getElementById("locationCategory").value;
  const description = document.getElementById("locationDescription").value;

  if (name && category && pendingLocationCoords) {
    const config = categoryConfig[category];

    const newLocation = {
      lat: pendingLocationCoords.lat,
      lng: pendingLocationCoords.lng,
      name: name,
      description: description,
    };

    locations[category].push(newLocation);
    createMarkers(category, locations[category]);

    // Checkbox mapping
    const checkboxIdMap = {
      kantorDesa: "kantor-desa",
      sekolah: "sekolah",
      posyandu: "posyandu",
      masjid: "masjid",
      jembatan: "jembatan",
      lahan: "lahan",
    };

    const checkbox = document.getElementById(checkboxIdMap[category]);
    if (checkbox && checkbox.checked) {
      if (layerGroups.facilities.hasLayer(markerLayers[category])) {
        layerGroups.facilities.removeLayer(markerLayers[category]);
      }
      markerLayers[category].addTo(layerGroups.facilities);
    }

    updateStatistics();
    closeModal();
    alert(`Lokasi "${name}" berhasil ditambahkan!`);
  } else {
    alert("Mohon lengkapi semua field yang wajib diisi!");
  }
}

// Close modal
function closeModal() {
  document.getElementById("addLocationModal").style.display = "none";
  document.getElementById("addLocationForm").reset();
  cancelAddLocation();
}

// Cancel add location
function cancelAddLocation() {
  isAddingLocation = false;
  const addBtn = document.getElementById("addLocationBtn");
  addBtn.innerHTML = '<i class="fas fa-plus"></i> Tambah Lokasi';
  addBtn.style.backgroundColor = "#34656d";
  map.getContainer().style.cursor = "";
  map.off("click", onMapClick);
}

// Initialize when DOM is ready
document.addEventListener("DOMContentLoaded", function () {
  updateStatistics();

  // Boundary controls
  document
    .getElementById("batas-kabupaten")
    .addEventListener("change", function () {
      if (this.checked) {
        kabupatenBoundary.addTo(layerGroups.boundaries);
      } else {
        layerGroups.boundaries.removeLayer(kabupatenBoundary);
      }
    });

  // BATAS DESA PANGGANG
  document
    .getElementById("batas-panggang")
    .addEventListener("change", function () {
      if (this.checked) {
        panggangBoundary.addTo(layerGroups.boundaries);
        map.fitBounds(panggangBoundary.getBounds());
      } else {
        layerGroups.boundaries.removeLayer(panggangBoundary);
      }
    });

  // Facility controls
  const facilityControls = [
    "kantor-desa",
    "sekolah",
    "posyandu",
    "masjid",
    "jembatan",
    "lahan",
  ];
  facilityControls.forEach((id) => {
    const checkbox = document.getElementById(id);
    let layerKey = id;
    if (id === "kantor-desa") layerKey = "kantorDesa";

    if (checkbox) {
      checkbox.addEventListener("change", function () {
        if (this.checked && markerLayers[layerKey]) {
          markerLayers[layerKey].addTo(layerGroups.facilities);
        } else if (markerLayers[layerKey]) {
          layerGroups.facilities.removeLayer(markerLayers[layerKey]);
        }
      });
    }
  });

  // Add location button event
  document
    .getElementById("addLocationBtn")
    .addEventListener("click", function () {
      if (!isAddingLocation) {
        isAddingLocation = true;
        this.textContent = "Klik di Peta untuk Menambah";
        this.style.backgroundColor = "#e74c3c";
        map.getContainer().style.cursor = "crosshair";
        map.on("click", onMapClick);
      } else {
        cancelAddLocation();
      }
    });

  // Modal controls
  document.getElementById("closeModal").addEventListener("click", closeModal);
  document.getElementById("cancelAdd").addEventListener("click", closeModal);

  // Form submission
  document
    .getElementById("addLocationForm")
    .addEventListener("submit", function (e) {
      e.preventDefault();
      addNewLocation();
    });

  // Export button
  document.getElementById("exportBtn").addEventListener("click", function () {
    const data = {
      totalLocations: Object.values(locations).reduce(
        (sum, arr) => sum + arr.length,
        0
      ),
      locations: locations,
      timestamp: new Date().toISOString(),
    };
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "sig-jepara-data.json";
    link.click();
    URL.revokeObjectURL(url);
  });

  // Search functionality
  document
    .querySelector(".search-box input")
    .addEventListener("keypress", function (e) {
      if (e.key === "Enter") {
        const searchTerm = this.value.toLowerCase();
        let found = false;
        Object.values(locations).forEach((locationGroup) => {
          locationGroup.forEach((location) => {
            if (location.name.toLowerCase().includes(searchTerm)) {
              map.setView([location.lat, location.lng], 17);
              found = true;
            }
          });
        });
        if (!found) {
          alert("Lokasi tidak ditemukan");
        }
      }
    });
});
