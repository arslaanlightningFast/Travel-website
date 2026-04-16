const id = new URLSearchParams(window.location.search).get("id");
const destination = (window.TRAVEL_DESTINATIONS || []).find((item) => item.id === id);

const root = document.getElementById("destinationDetails");

function renderNotFound() {
  root.innerHTML = `
    <div class="alert alert-warning">
      Destination not found. <a href="./index.html" class="alert-link">Return to homepage</a>.
    </div>`;
}

function renderDetails(item) {
  const gallery = [item.image, item.image, item.image]
    .map(
      (img, index) =>
        `<div class="col-md-4 mb-3"><img src="${img}" alt="${item.name} view ${index + 1}" loading="lazy"></div>`
    )
    .join("");

  const attractions = item.attractions.map((x) => `<li class="mb-2">${x}</li>`).join("");
  root.innerHTML = `
    <div class="mb-4">
      <h1 class="display-5 fw-bold">${item.name}, ${item.country}</h1>
      <p class="lead text-secondary">${item.shortDescription}</p>
    </div>

    <div class="row gallery-grid mb-4">${gallery}</div>

    <div class="card border-0 shadow-sm mb-3">
      <div class="card-body">
        <h3 class="h5">Detailed Description</h3>
        <p class="mb-0">${item.description}</p>
      </div>
    </div>

    <div class="row g-3">
      <div class="col-md-6">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <h3 class="h5">Best Time to Visit</h3>
            <p class="mb-0">${item.bestTime}</p>
          </div>
        </div>
      </div>
      <div class="col-md-6">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <h3 class="h5">Local Culture & Food</h3>
            <p class="mb-0">${item.cultureFood}</p>
          </div>
        </div>
      </div>
    </div>

    <div class="card border-0 shadow-sm mt-3">
      <div class="card-body">
        <h3 class="h5">Famous Attractions</h3>
        <ul class="mb-0">${attractions}</ul>
      </div>
    </div>`;
}

if (!destination) {
  renderNotFound();
} else {
  renderDetails(destination);
}
