		const SIZE = 12;
		const WORDS = [
			"COMPONENTE",
			"ARTEFACTO",
			"SCRUM",
			"KANBAN",
			"AGIL",
			"UML",
			"CASE",
			"INTERFAZ",
			"MODULO",
			"CODIGO"
		];

		const DIRECTIONS = [
			[0, 1],
			[1, 0],
			[1, 1],
			[0, -1],
			[-1, 0],
			[-1, -1],
			[1, -1],
			[-1, 1]
		];

		let board = [];
		let foundWords = new Set();
		let selecting = false;
		let startCell = null;
		let currentSelection = [];
		let seconds = 0;
		let timerId = null;

		const gridEl = document.getElementById("grid");
		const wordsListEl = document.getElementById("wordsList");
		const countEl = document.getElementById("count");
		const totalEl = document.getElementById("total");
		const timerEl = document.getElementById("timer");
		const winBannerEl = document.getElementById("winBanner");

		function startTimer() {
			clearInterval(timerId);
			seconds = 0;
			timerEl.textContent = "00:00";
			timerId = setInterval(() => {
				seconds++;
				const m = String(Math.floor(seconds / 60)).padStart(2, "0");
				const s = String(seconds % 60).padStart(2, "0");
				timerEl.textContent = `${m}:${s}`;
			}, 1000);
		}

		function canPlace(word, r, c, dr, dc) {
			for (let i = 0; i < word.length; i++) {
				const nr = r + dr * i;
				const nc = c + dc * i;
				if (nr < 0 || nr >= SIZE || nc < 0 || nc >= SIZE) return false;
				if (board[nr][nc] !== "" && board[nr][nc] !== word[i]) return false;
			}
			return true;
		}

		function generateBoard() {
			board = Array.from({ length: SIZE }, () => Array(SIZE).fill(""));
			const sorted = [...WORDS].sort((a, b) => b.length - a.length);

			for (const word of sorted) {
				let placed = false;
				let attempts = 0;
				while (!placed && attempts < 300) {
					attempts++;
					const [dr, dc] = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)];
					const r = Math.floor(Math.random() * SIZE);
					const c = Math.floor(Math.random() * SIZE);
					if (canPlace(word, r, c, dr, dc)) {
						for (let i = 0; i < word.length; i++) {
							board[r + dr * i][c + dc * i] = word[i];
						}
						placed = true;
					}
				}
			}

			const alphabet = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ";
			for (let r = 0; r < SIZE; r++) {
				for (let c = 0; c < SIZE; c++) {
					if (board[r][c] === "") {
						board[r][c] = alphabet[Math.floor(Math.random() * alphabet.length)];
					}
				}
			}
		}

		function render() {
			gridEl.innerHTML = "";
			for (let r = 0; r < SIZE; r++) {
				for (let c = 0; c < SIZE; c++) {
					const div = document.createElement("div");
					div.className = "cell";
					div.textContent = board[r][c];
					div.dataset.r = r;
					div.dataset.c = c;
					gridEl.appendChild(div);
				}
			}

			wordsListEl.innerHTML = "";
			for (const w of WORDS) {
				const chip = document.createElement("span");
				chip.className = "word-chip" + (foundWords.has(w) ? " done" : "");
				chip.textContent = w;
				chip.dataset.word = w;
				wordsListEl.appendChild(chip);
			}

			totalEl.textContent = WORDS.length;
			countEl.textContent = foundWords.size;
		}

		function getCellEl(r, c) {
			return gridEl.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`);
		}

		function clearSelecting() {
			document.querySelectorAll(".cell.selecting").forEach(el => el.classList.remove("selecting"));
			currentSelection = [];
		}

		function getLineCells(r1, c1, r2, c2) {
			const dr = r2 - r1;
			const dc = c2 - c1;
			const steps = Math.max(Math.abs(dr), Math.abs(dc));
			if (steps === 0) return [[r1, c1]];
			if (dr !== 0 && dc !== 0 && Math.abs(dr) !== Math.abs(dc)) return [[r1, c1]];

			const stepR = dr === 0 ? 0 : dr / Math.abs(dr);
			const stepC = dc === 0 ? 0 : dc / Math.abs(dc);
			const cells = [];
			for (let i = 0; i <= steps; i++) {
				cells.push([r1 + stepR * i, c1 + stepC * i]);
			}
			return cells;
		}

		function updateSelection(target) {
			if (!selecting || !startCell || !target || !target.classList.contains("cell")) return;
			const r2 = Number(target.dataset.r);
			const c2 = Number(target.dataset.c);
			clearSelecting();
			currentSelection = getLineCells(startCell.r, startCell.c, r2, c2);
			for (const [r, c] of currentSelection) {
				const el = getCellEl(r, c);
				if (el) el.classList.add("selecting");
			}
		}

		function finishSelection() {
			if (!selecting) return;
			selecting = false;

			const selectedWord = currentSelection.map(([r, c]) => board[r][c]).join("");
			const reversedWord = selectedWord.split("").reverse().join("");
			const matched = WORDS.find(w => !foundWords.has(w) && (w === selectedWord || w === reversedWord));

			if (matched) {
				foundWords.add(matched);
				for (const [r, c] of currentSelection) {
					const el = getCellEl(r, c);
					if (el) el.classList.add("found");
				}
				const chip = wordsListEl.querySelector(`.word-chip[data-word="${matched}"]`);
				if (chip) chip.classList.add("done");
				countEl.textContent = foundWords.size;

				if (foundWords.size === WORDS.length) {
					clearInterval(timerId);
					winBannerEl.classList.add("show");
				}
			}

			clearSelecting();
			startCell = null;
		}

		gridEl.addEventListener("pointerdown", e => {
			const cell = e.target.closest(".cell");
			if (!cell) return;
			selecting = true;
			startCell = { r: Number(cell.dataset.r), c: Number(cell.dataset.c) };
			updateSelection(cell);
		});

		gridEl.addEventListener("pointermove", e => {
			if (!selecting) return;
			const el = document.elementFromPoint(e.clientX, e.clientY);
			const cell = el ? el.closest(".cell") : null;
			if (cell) updateSelection(cell);
		});

		window.addEventListener("pointerup", finishSelection);

		function init() {
			foundWords.clear();
			winBannerEl.classList.remove("show");
			generateBoard();
			render();
			startTimer();
		}

		document.getElementById("resetBtn").addEventListener("click", init);
		init();