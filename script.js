const intro = document.getElementById("intro");
const board = document.getElementById("board");
const upload = document.getElementById("upload");
const grid = document.getElementById("grid");
const doodleSelect = document.getElementById("doodleSelect");
const exportBtn = document.getElementById("export");

/* ENTRAR */
function entrar() {
  intro.classList.add("hidden");
  board.classList.remove("hidden");
  carregar();
}

/* UPLOAD */
upload.addEventListener("change", e => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => criarCard(reader.result);
  reader.readAsDataURL(file);
  upload.value = "";
});

/* CRIAR CARD */
function criarCard(src, text = "", dateText = null) {
  const card = document.createElement("div");
  card.className = "card polaroid";
  card.draggable = true;

  const img = document.createElement("img");
  img.src = src;

  const textarea = document.createElement("textarea");
  textarea.placeholder = "escreva aqui o que essa imagem representa para você";
  textarea.value = text;
  textarea.oninput = salvar;

  const date = document.createElement("div");
  date.className = "date";
  date.textContent = dateText || new Date().toLocaleDateString("pt-BR");

  const del = document.createElement("div");
  del.className = "delete";
  del.textContent = "×";
  del.onclick = () => {
    card.remove();
    salvar();
  };

  card.append(del, img, textarea, date);
  grid.appendChild(card);

  drag(card);
  salvar();
}

/* DRAG */
function drag(card) {
  card.addEventListener("dragstart", () => card.classList.add("dragging"));
  card.addEventListener("dragend", () => {
    card.classList.remove("dragging");
    salvar();
  });

  grid.addEventListener("dragover", e => {
    e.preventDefault();
    const dragging = document.querySelector(".dragging");
    const after = [...grid.children].find(c =>
      e.clientY < c.getBoundingClientRect().top + c.offsetHeight / 2
    );
    after ? grid.insertBefore(dragging, after) : grid.appendChild(dragging);
  });
}

/* DOODLES */
doodleSelect.onchange = () => {
  grid.dataset.doodle = doodleSelect.value;
  salvar();
};

/* SALVAR */
function salvar() {
  const cards = [...grid.children].map(card => ({
    img: card.querySelector("img").src,
    text: card.querySelector("textarea").value,
    date: card.querySelector(".date").textContent
  }));

  localStorage.setItem("vision2026", JSON.stringify({
    cards,
    doodle: grid.dataset.doodle
  }));
}

/* CARREGAR */
function carregar() {
  const saved = JSON.parse(localStorage.getItem("vision2026"));
  if (!saved) return;

  grid.dataset.doodle = saved.doodle || "stars";
  saved.cards.forEach(c => criarCard(c.img, c.text, c.date));
}

/* 📸 EXPORTAR — AGORA FUNCIONA */
exportBtn.addEventListener("click", () => {
  html2canvas(grid, {
    backgroundColor: null, /* mantém o fundo */
    scale: 2               /* melhora a qualidade */
  }).then(canvas => {
    const link = document.createElement("a");
    link.download = "vision-board-2026.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  });
});