const destinations = window.TRAVEL_DESTINATIONS || [];
const grid = document.getElementById("destinationsGrid");
const searchInput = document.getElementById("searchInput");
const categoryButtons = Array.from(document.querySelectorAll(".category-btn"));
let currentCategory = "all";

const iconRefs = {
  beaches: "icon-wave",
  mountains: "icon-mountain",
  historical: "icon-column",
  adventure: "icon-compass"
};

function destinationCard(item) {
  return `
    <div class="col-md-6 col-lg-4">
      <article class="card destination-card h-100">
        <img src="${item.image}" class="card-img-top" alt="${item.name}" loading="lazy" width="400" height="220">
        <div class="card-body d-flex flex-column">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <h5 class="card-title mb-0">${item.name}</h5>
            <span class="icon-chip">
              <svg class="icon" aria-hidden="true"><use href="../images/sprite.svg#${iconRefs[item.category]}"></use></svg>
            </span>
          </div>
          <p class="text-primary fw-medium mb-2">${item.country}</p>
          <p class="card-text text-secondary flex-grow-1">${item.shortDescription}</p>
          <a class="btn btn-outline-primary mt-3" href="./destination.html?id=${item.id}">Explore More</a>
        </div>
      </article>
    </div>`;
}

function filterDestinations() {
  const q = searchInput.value.trim().toLowerCase();
  const filtered = destinations.filter((item) => {
    const matchesCategory = currentCategory === "all" || item.category === currentCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(q) ||
      item.country.toLowerCase().includes(q) ||
      item.shortDescription.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  grid.innerHTML =
    filtered.length > 0
      ? filtered.map(destinationCard).join("")
      : '<div class="col-12"><div class="alert alert-info">No destinations found. Try a different search.</div></div>';
}

searchInput.addEventListener("input", filterDestinations);
categoryButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    categoryButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentCategory = btn.dataset.category;
    filterDestinations();
  });
});

function animateHeroDots() {
  const dots = Array.from(document.querySelectorAll(".floating-dot"));
  if (!dots.length) {
    return;
  }

  let start;
  function frame(timestamp) {
    if (!start) start = timestamp;
    const t = (timestamp - start) / 1000;
    dots.forEach((dot, i) => {
      const x = Math.sin(t * (0.7 + i * 0.2)) * (8 + i * 4);
      const y = Math.cos(t * (0.9 + i * 0.2)) * (6 + i * 3);
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("../../service-worker.js").catch(() => {});
  });
}

filterDestinations();
animateHeroDots();
