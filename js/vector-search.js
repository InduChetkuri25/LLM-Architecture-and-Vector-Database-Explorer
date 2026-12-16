const form = document.querySelector("#search-form");
const results = document.querySelector("#search-results");
const status = document.querySelector("#search-status");
const explanation = document.querySelector("#metric-explanation");
const example = document.querySelector("#worked-example");
const calculation = document.querySelector("#calculation");
const scoreHeading = document.querySelector("#score-heading");
const category = form.elements.category;
const format = (number) => Number(number.toPrecision(6)).toString();
const displayVector = (vector) => "[" + vector.map(format).join(", ") + "]";
const dot = (a, b) => a.reduce((total, value, index) => total + value * b[index], 0);
const norm = (vector) => Math.hypot(...vector);

const metrics = {
  cosine: {
    label: "Cosine similarity",
    formula: "(q · d) / (‖q‖ × ‖d‖). Higher values indicate closer directions.",
    score: (q, d) => {
      const lengths = norm(q) * norm(d);
      return lengths ? Math.max(-1, Math.min(1, dot(q, d) / lengths)) : null;
    },
    work: (q, d) => format(dot(q, d)) + " / (" + format(norm(q)) + " × " + format(norm(d)) + ")",
    order: -1,
  },
  dot: {
    label: "Dot product",
    formula: "Σ(qᵢ × dᵢ). Higher values rank first. Vector lengths affect the score.",
    score: dot,
    work: (q, d) => q.map((value, index) => "(" + format(value) + " × " + format(d[index]) + ")").join(" + "),
    order: -1,
  },
  distance: {
    label: "Euclidean distance",
    formula: "√Σ(qᵢ − dᵢ)². Lower values indicate closer points.",
    score: (q, d) => Math.hypot(...q.map((value, index) => value - d[index])),
    work: (q, d) => "√(" + q.map((value, index) => "(" + format(value) + " − " + format(d[index]) + ")²").join(" + ") + ")",
    order: 1,
  },
};

function addRow(parent, values) {
  const row = document.createElement("tr");
  for (const value of values) {
    const cell = document.createElement("td");
    cell.textContent = value;
    row.append(cell);
  }
  parent.append(row);
}

async function loadDataset() {
  try {
    const response = await fetch("data/sample-vectors.json");
    if (!response.ok) throw new Error("HTTP " + response.status);
    const documents = await response.json();

    const filters = [...new Set(documents.map((document) => document.category))].sort();
    for (const filter of filters) category.add(new Option(filter, filter));
    form.elements.topK.max = documents.length;

    for (const document of documents) {
      addRow(window.document.querySelector("#dataset"), [document.title, document.category, displayVector(document.vector)]);
    }

    function search() {
      const query = ["x", "y", "z"].map((axis) => form.elements[axis].valueAsNumber);
      const metric = metrics[form.elements.metric.value];
      const matches = documents.filter((document) => !category.value || category.value === document.category);
      const ranked = matches.map((document) => ({...document, score: metric.score(query, document.vector)}))
        .filter((document) => document.score !== null)
        .sort((a, b) => metric.order * (a.score - b.score) || a.id.localeCompare(b.id));
      const selected = ranked.slice(0, form.elements.topK.valueAsNumber);

      results.replaceChildren();
      scoreHeading.textContent = metric.label;
      explanation.textContent = metric.formula;
      for (const [index, result] of selected.entries()) {
        addRow(results, [index + 1, result.title + " · " + result.category, displayVector(result.vector), format(result.score)]);
      }

      const excluded = matches.length - ranked.length;
      status.textContent = excluded
        ? selected.length + " ranked. " + excluded + " undefined scores excluded because cosine requires nonzero vectors."
        : "Showing " + selected.length + " of " + matches.length + " matching documents.";
      const [top] = selected;
      example.hidden = !top;
      if (top) calculation.textContent = metric.work(query, top.vector) + " = " + format(top.score);
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      search();
    });
    document.querySelector("#run-search").disabled = false;
    search();
  } catch (error) {
    status.textContent = "The sample dataset could not be loaded. Open the app from a static HTTP host and reload.";
    console.error(error);
  }
}

loadDataset();
