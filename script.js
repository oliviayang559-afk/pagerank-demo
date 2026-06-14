const initialPages = [
  {
    id: "alpha",
    title: "Alpha Academy",
    url: "alpha.edu/research",
    snippet: "A student-friendly research hub with study guides, citation help, and academic sources for class projects.",
    color: "#0b7fab",
    x: 130,
    y: 120
  },
  {
    id: "bravo",
    title: "Bravo Library",
    url: "bravo.edu/library",
    snippet: "Digital library pages with reference articles, science databases, and links recommended by teachers.",
    color: "#16825d",
    x: 360,
    y: 78
  },
  {
    id: "cosmo",
    title: "Cosmo Science",
    url: "cosmo.edu/science",
    snippet: "Science explainers, lab examples, and research summaries connected by many trusted school pages.",
    color: "#c44a32",
    x: 590,
    y: 170
  },
  {
    id: "delta",
    title: "Delta History",
    url: "delta.edu/history",
    snippet: "History timelines, primary-source notes, and classroom reading lists for social studies research.",
    color: "#7652b8",
    x: 470,
    y: 355
  },
  {
    id: "echo",
    title: "Echo Student Blog",
    url: "echo.edu/blog",
    snippet: "Student-written posts that become more visible when stronger pages link to them in the mini web.",
    color: "#e0a92f",
    x: 185,
    y: 330
  }
];

const initialLinks = [
  ["alpha", "bravo"],
  ["alpha", "cosmo"],
  ["bravo", "cosmo"],
  ["bravo", "delta"],
  ["cosmo", "bravo"],
  ["delta", "bravo"],
  ["delta", "echo"],
  ["echo", "alpha"],
  ["echo", "bravo"]
];

let links = initialLinks.map((link) => [...link]);
let simulationRound = 0;
let simulationScores = getInitialScores();
let simulationTimer = null;

const pageById = new Map(initialPages.map((page) => [page.id, page]));
const fromPage = document.querySelector("#fromPage");
const toPage = document.querySelector("#toPage");
const searchForm = document.querySelector("#searchForm");
const topSearchForm = document.querySelector("#topSearchForm");
const searchInput = document.querySelector("#searchInput");
const topSearchInput = document.querySelector("#topSearchInput");
const luckyButton = document.querySelector("#luckyButton");
const dampingInput = document.querySelector("#dampingInput");
const dampingLabel = document.querySelector("#dampingLabel");
const addLinkButton = document.querySelector("#addLinkButton");
const resetButton = document.querySelector("#resetButton");
const graphSvg = document.querySelector("#graphSvg");
const resultsList = document.querySelector("#resultsList");
const resultStats = document.querySelector("#resultStats");
const iterationTable = document.querySelector("#iterationTable");
const linksList = document.querySelector("#linksList");
const simulationRoundLabel = document.querySelector("#simulationRound");
const simulationScoresPanel = document.querySelector("#simulationScores");
const simulationOrder = document.querySelector("#simulationOrder");
const stepSimulationButton = document.querySelector("#stepSimulationButton");
const autoSimulationButton = document.querySelector("#autoSimulationButton");
const resetSimulationButton = document.querySelector("#resetSimulationButton");
const codeBlock = document.querySelector("#codeBlock");
const copyCodeButton = document.querySelector("#copyCodeButton");
const codeCopyStatus = document.querySelector("#codeCopyStatus");

const corePageRankCode = `function calculatePageRank(pages, links, damping = 0.85, rounds = 8) {
  const pageCount = pages.length;
  let scores = Object.fromEntries(pages.map((page) => [page.id, 1 / pageCount]));

  for (let round = 1; round <= rounds; round += 1) {
    const nextScores = Object.fromEntries(
      pages.map((page) => [page.id, (1 - damping) / pageCount])
    );

    for (const page of pages) {
      const outgoing = links.filter(([source]) => source === page.id);

      if (outgoing.length === 0) {
        const sharedScore = (damping * scores[page.id]) / pageCount;
        for (const target of pages) nextScores[target.id] += sharedScore;
      } else {
        const sharedScore = (damping * scores[page.id]) / outgoing.length;
        for (const [, targetId] of outgoing) nextScores[targetId] += sharedScore;
      }
    }

    scores = nextScores;
  }

  return scores;
}`;

function getInitialScores() {
  return Object.fromEntries(initialPages.map((page) => [page.id, 1 / initialPages.length]));
}

function stepPageRank(scores, damping) {
  const pageCount = initialPages.length;
  const nextScores = Object.fromEntries(
    initialPages.map((page) => [page.id, (1 - damping) / pageCount])
  );

  for (const page of initialPages) {
    const outgoing = links.filter(([source]) => source === page.id);

    if (outgoing.length === 0) {
      const sharedScore = (damping * scores[page.id]) / pageCount;
      for (const target of initialPages) nextScores[target.id] += sharedScore;
    } else {
      const sharedScore = (damping * scores[page.id]) / outgoing.length;
      for (const [, targetId] of outgoing) nextScores[targetId] += sharedScore;
    }
  }

  return nextScores;
}

function populateSelectors() {
  const options = initialPages
    .map((page) => `<option value="${page.id}">${page.title}</option>`)
    .join("");
  fromPage.innerHTML = options;
  toPage.innerHTML = options;
  fromPage.value = "alpha";
  toPage.value = "delta";
}

function calculatePageRank(damping, rounds = 8) {
  let scores = getInitialScores();
  const history = [{ round: 0, scores: { ...scores } }];

  for (let round = 1; round <= rounds; round += 1) {
    scores = stepPageRank(scores, damping);
    history.push({ round, scores: { ...scores } });
  }

  return { scores, history };
}

function renderGraph(scores) {
  const edges = links
    .map(([sourceId, targetId]) => {
      const source = pageById.get(sourceId);
      const target = pageById.get(targetId);
      const dx = target.x - source.x;
      const dy = target.y - source.y;
      const distance = Math.hypot(dx, dy);
      const offsetX = (dx / distance) * 42;
      const offsetY = (dy / distance) * 42;
      return `<line class="edge" x1="${source.x + offsetX}" y1="${source.y + offsetY}" x2="${target.x - offsetX}" y2="${target.y - offsetY}"></line>`;
    })
    .join("");

  const nodes = initialPages
    .map((page) => {
      const radius = 34 + scores[page.id] * 95;
      return `
        <g class="node" transform="translate(${page.x} ${page.y})">
          <circle r="${radius.toFixed(1)}" fill="${page.color}"></circle>
          <text y="-5">${page.title.split(" ")[0]}</text>
          <text class="score-label" y="${radius + 24}">${scores[page.id].toFixed(3)}</text>
        </g>
      `;
    })
    .join("");

  const defs = graphSvg.querySelector("defs").outerHTML;
  graphSvg.innerHTML = `${defs}<g>${edges}</g><g>${nodes}</g>`;
}

function renderResults(scores) {
  const rankedPages = [...initialPages].sort((a, b) => scores[b.id] - scores[a.id]);
  const query = topSearchInput.value.trim() || searchInput.value.trim() || "best school research websites";

  resultStats.textContent = `About ${rankedPages.length} results for "${query}" ranked with PageRank in 0.08 seconds.`;

  resultsList.innerHTML = rankedPages
    .map((page, index) => {
      const percent = Math.round(scores[page.id] * 1000) / 10;
      const incoming = links.filter(([, target]) => target === page.id).length;
      const outgoing = links.filter(([source]) => source === page.id).length;
      return `
        <li class="result-card">
          <div class="result-source">
            <span class="favicon" style="background: ${page.color}">${page.title.charAt(0)}</span>
            <div>
              <div>${page.title}</div>
              <div class="result-url">https://${page.url}</div>
            </div>
          </div>
          <div class="result-title">${page.title} - Ranked Result #${index + 1}</div>
          <p class="result-snippet">${page.snippet}</p>
          <div class="score-line">
            <span class="score-badge">PageRank score: ${percent}%</span>
            <span>${incoming} incoming links</span>
            <span>${outgoing} outgoing links</span>
          </div>
        </li>
      `;
    })
    .join("");
}

function renderIterationTable(history) {
  const latestRounds = history.slice(-5);
  const header = `
    <tr>
      <th>Round</th>
      ${initialPages.map((page) => `<th>${page.title.split(" ")[0]}</th>`).join("")}
    </tr>
  `;
  const rows = latestRounds
    .map((entry) => {
      const cells = initialPages
        .map((page) => `<td>${entry.scores[page.id].toFixed(3)}</td>`)
        .join("");
      return `<tr><td>${entry.round}</td>${cells}</tr>`;
    })
    .join("");

  iterationTable.innerHTML = `<table>${header}${rows}</table>`;
}

function renderLinks() {
  linksList.innerHTML = links
    .map(([sourceId, targetId], index) => {
      const source = pageById.get(sourceId).title;
      const target = pageById.get(targetId).title;
      return `
        <div class="link-row">
          <span>${source} -> ${target}</span>
          <button class="remove-link" type="button" data-index="${index}" aria-label="Remove ${source} to ${target} link">x</button>
        </div>
      `;
    })
    .join("");
}

function getRankedPages(scores) {
  return [...initialPages].sort((a, b) => scores[b.id] - scores[a.id]);
}

function renderSimulation() {
  simulationRoundLabel.textContent = `Round ${simulationRound}`;
  simulationScoresPanel.innerHTML = initialPages
    .map((page) => {
      const percent = Math.round(simulationScores[page.id] * 1000) / 10;
      return `
        <div class="score-meter">
          <span>${page.title.split(" ")[0]}</span>
          <span class="meter-track"><span class="meter-fill" style="width: ${percent}%; background: ${page.color}"></span></span>
          <strong>${percent}%</strong>
        </div>
      `;
    })
    .join("");

  simulationOrder.innerHTML = getRankedPages(simulationScores)
    .map((page) => `<li>${page.title}</li>`)
    .join("");
}

function stopSimulationTimer() {
  if (!simulationTimer) return;
  clearInterval(simulationTimer);
  simulationTimer = null;
  autoSimulationButton.textContent = "Run 8 rounds";
}

function resetSimulation() {
  stopSimulationTimer();
  simulationRound = 0;
  simulationScores = getInitialScores();
  renderSimulation();
}

function runSimulationStep() {
  simulationScores = stepPageRank(simulationScores, Number(dampingInput.value));
  simulationRound += 1;
  renderSimulation();
}

function render() {
  const damping = Number(dampingInput.value);
  dampingLabel.textContent = damping.toFixed(2);
  const { scores, history } = calculatePageRank(damping);
  renderGraph(scores);
  renderResults(scores);
  renderIterationTable(history);
  renderLinks();
  renderSimulation();
}

function addLink() {
  const source = fromPage.value;
  const target = toPage.value;
  const alreadyExists = links.some(([from, to]) => from === source && to === target);

  if (source === target || alreadyExists) return;
  links = [...links, [source, target]];
  resetSimulation();
  render();
}

function runSearch(event, sourceInput) {
  event.preventDefault();
  const query = sourceInput.value.trim() || "best school research websites";
  searchInput.value = query;
  topSearchInput.value = query;
  render();
  document.querySelector("#resultsPage").scrollIntoView({ behavior: "smooth", block: "start" });
}

linksList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-index]");
  if (!button) return;
  links = links.filter((_, index) => index !== Number(button.dataset.index));
  resetSimulation();
  render();
});

addLinkButton.addEventListener("click", addLink);
dampingInput.addEventListener("input", () => {
  resetSimulation();
  render();
});
searchForm.addEventListener("submit", (event) => runSearch(event, searchInput));
topSearchForm.addEventListener("submit", (event) => runSearch(event, topSearchInput));
luckyButton.addEventListener("click", () => {
  const { scores } = calculatePageRank(Number(dampingInput.value));
  const bestPage = [...initialPages].sort((a, b) => scores[b.id] - scores[a.id])[0];
  searchInput.value = bestPage.title;
  topSearchInput.value = bestPage.title;
  render();
  document.querySelector("#resultsPage").scrollIntoView({ behavior: "smooth", block: "start" });
});
resetButton.addEventListener("click", () => {
  links = initialLinks.map((link) => [...link]);
  dampingInput.value = "0.85";
  resetSimulation();
  render();
});
stepSimulationButton.addEventListener("click", runSimulationStep);
resetSimulationButton.addEventListener("click", resetSimulation);
autoSimulationButton.addEventListener("click", () => {
  if (simulationTimer) {
    stopSimulationTimer();
    return;
  }

  let remainingRounds = 8;
  autoSimulationButton.textContent = "Stop";
  simulationTimer = setInterval(() => {
    runSimulationStep();
    remainingRounds -= 1;
    if (remainingRounds === 0) stopSimulationTimer();
  }, 550);
});
copyCodeButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(corePageRankCode);
    codeCopyStatus.textContent = "Code copied.";
  } catch {
    codeCopyStatus.textContent = "Copy is blocked here, but the code is visible above.";
  }
});

populateSelectors();
codeBlock.textContent = corePageRankCode;
render();
