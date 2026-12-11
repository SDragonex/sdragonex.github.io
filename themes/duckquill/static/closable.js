const closable = document.querySelectorAll("details.closable");

closable.forEach((detail) => {
	detail.addEventListener("toggle", () => {
		if (detail.open) setTargetDetail(detail);
	});
});

function setTargetDetail(targetDetail) {
	closable.forEach((detail) => {
		if (detail !== targetDetail) {
			detail.open = false;
		}
	});
}

document.addEventListener("click", function (event) {
	const isClickInsideDetail = [...closable].some((detail) =>
		detail.contains(event.target)
	);

	if (!isClickInsideDetail) {
		closable.forEach((detail) => {
			detail.open = false;
		});
	}
});

document.addEventListener("keydown", function (event) {
	if (event.key !== "Escape") return;
	closable.forEach((detail) => {
		if (!detail.open) return;
		const hadFocus = detail.contains(document.activeElement);
		detail.open = false;
		if (hadFocus) {
			const summary = detail.querySelector("summary");
			if (summary && typeof summary.focus === "function") {
				summary.focus();
			}
		}
	});
});

