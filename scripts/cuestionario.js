		const form = document.getElementById("quizForm");
		const cards = document.querySelectorAll(".question-card");
		const resultBox = document.getElementById("resultBox");
		const scoreText = document.getElementById("scoreText");
		const msgText = document.getElementById("msgText");
		const resetBtn = document.getElementById("resetBtn");

		form.addEventListener("submit", e => {
			e.preventDefault();
			let score = 0;

			cards.forEach(card => {
				const right = card.dataset.answer;
				const selected = card.querySelector("input[type='radio']:checked");
				const labels = card.querySelectorAll(".option");

				labels.forEach(lbl => lbl.classList.remove("correct", "wrong"));

				labels.forEach(lbl => {
					const input = lbl.querySelector("input");
					if (input.value === right) {
						lbl.classList.add("correct");
					}
					if (selected && input.checked && input.value !== right) {
						lbl.classList.add("wrong");
					}
				});

				if (selected && selected.value === right) {
					score++;
				}
			});

			scoreText.textContent = `Obtuviste ${score} de ${cards.length}`;
			if (score === cards.length) {
				msgText.textContent = "¡Excelente! Dominaste todos los puntos del tríptico.";
			} else if (score >= 4) {
				msgText.textContent = "¡Muy bien! Captaste lo esencial de la presentación.";
			} else {
				msgText.textContent = "Buen intento. Puedes revisar el tríptico y volver a intentar.";
			}

			resultBox.classList.add("show");
			resultBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
		});

		resetBtn.addEventListener("click", () => {
			form.reset();
			document.querySelectorAll(".option").forEach(lbl => lbl.classList.remove("correct", "wrong"));
			resultBox.classList.remove("show");
		});