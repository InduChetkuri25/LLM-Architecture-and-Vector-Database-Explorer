const diagrams = {
  chatbot: [
    ["User interface", "Collects requests and displays answers, citations, and application errors."],
    ["Authentication", "Establishes who the caller is and lets the application resolve roles and tenant membership."],
    ["API gateway", "Routes requests and applies request size, rate, and timeout limits."],
    ["Input validation", "Checks allowed request fields, sizes, and formats before work begins."],
    ["Tokenization", "Maps text to token IDs under the relevant model's vocabulary and helps enforce token budgets."],
    ["Embedding model", "Produces a query vector in the same embedding space as the indexed documents."],
    ["Vector database", "Stores document vectors and metadata and provides similarity search."],
    ["Retrieval system", "Searches authorized documents, filters by metadata and ranks candidate passages."],
    ["Context construction", "Fits selected sources and conversation history into the context window with clear source boundaries."],
    ["Language model", "Uses attention over context and predicts successive output tokens."],
    ["Conversation management", "Stores or summarizes prior turns within session, tenant, and retention boundaries."],
    ["Output validation", "Checks output schema, sensitive content, and application rules before release."],
    ["Source citations", "Maps claims or references back to retrievable authorized source IDs."],
    ["Monitoring and logging", "Tracks latency, policy decisions, and errors while minimizing sensitive data."],
  ],
  rag: [
    ["Document ingestion", "Collects approved source documents and records provenance and access metadata."],
    ["Text extraction", "Parses readable text from source files and retains stable section identifiers."],
    ["Chunking", "Splits content into retrievable passages with enough local context."],
    ["Embedding generation", "Encodes each passage into a vector using the selected embedding model."],
    ["Vector storage", "Indexes vectors with source IDs, revisions, and access metadata."],
    ["User query", "Captures a question and resolves the caller's document permissions."],
    ["Query embedding", "Encodes the question in the same vector space as the indexed passages."],
    ["Similarity search", "Ranks candidate vectors using the configured metric within the authorized search scope."],
    ["Context retrieval", "Loads matching passages and source metadata within the request budget."],
    ["LLM inference", "Conditions generation on the question and retrieved evidence."],
    ["Output validation", "Checks citation IDs and output rules and decides whether escalation is required."],
    ["Response with citations", "Returns the answer with links or identifiers that let the user inspect its evidence."],
  ],
};

const svgNamespace = "http://www.w3.org/2000/svg";
function svgElement(tag, attrs = {}) {
  const element = document.createElementNS(svgNamespace, tag);
  for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, value);
  return element;
}

function renderDiagram(container) {
  const key = container.dataset.diagram;
  const steps = diagrams[key];
  const drawing = container.querySelector(".diagram-panel");
  const detail = container.querySelector(".diagram-detail");
  const mobile = matchMedia("(max-width: 540px)");
  let active = 0;

  function render() {
    const cols = mobile.matches ? 2 : 3;
    const rows = Math.ceil(steps.length / cols);
    const width = cols * 172 + 16;
    const svg = svgElement("svg", {viewBox: "0 0 " + width + " " + (rows * 76 + 15), role: "group", "aria-label": key === "rag" ? "Interactive RAG workflow" : "Interactive chatbot request workflow"});
    const markerId = key + "-arrow";
    const defs = svgElement("defs");
    const marker = svgElement("marker", {id: markerId, viewBox: "0 0 10 10", refX: "8", refY: "5", markerWidth: "5", markerHeight: "5", orient: "auto-start-reverse"});
    marker.append(svgElement("path", {d: "M0 0L10 5L0 10Z", fill: "#8a9abe"}));
    defs.append(marker);
    svg.append(defs);
    const points = steps.map((_, index) => {
      const row = Math.floor(index / cols);
      const col = row % 2 ? cols - 1 - index % cols : index % cols;
      return {x: 16 + col * 172, y: 14 + row * 76};
    });
    points.slice(1).forEach((point, i) => {
      const last = points[i];
      let coords;
      if (point.y !== last.y) coords = [last.x + 78, last.y + 48, point.x + 78, point.y - 3];
      else if (point.x > last.x) coords = [last.x + 156, last.y + 24, point.x - 3, point.y + 24];
      else coords = [last.x, last.y + 24, point.x + 159, point.y + 24];
      svg.append(svgElement("line", {x1: coords[0], y1: coords[1], x2: coords[2], y2: coords[3], stroke: "#8a9abe", "stroke-width": "1.5", "marker-end": "url(#" + markerId + ")"}));
    });
    const nodes = steps.map(([name], index) => {
      const point = points[index];
      const node = svgElement("g", {transform: "translate(" + point.x + " " + point.y + ")", role: "button", tabindex: "0", "aria-label": name, "aria-pressed": "false"});
      node.append(svgElement("rect", {width: "156", height: "48", rx: "9", fill: "#fff", stroke: "#cbd7ef"}));
      const label = svgElement("text", {x: "78", y: "29", "text-anchor": "middle", fill: "#122646", "font-size": "12", "font-weight": "650", "pointer-events": "none"});
      label.textContent = name;
      node.append(label);
      node.addEventListener("click", () => select(index));
      node.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          select(index);
        }
      });
      svg.append(node);
      return node;
    });
    function select(index) {
      active = index;
      nodes.forEach((node, i) => node.setAttribute("aria-pressed", String(i === index)));
      const heading = document.createElement("h3");
      heading.textContent = steps[index][0];
      const description = document.createElement("p");
      description.textContent = steps[index][1];
      detail.replaceChildren(heading, description);
    }
    drawing.replaceChildren(svg);
    select(active);
  }
  mobile.addEventListener("change", render);
  render();
}

document.querySelectorAll("[data-diagram]").forEach(renderDiagram);
