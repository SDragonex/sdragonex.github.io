	// Based on https://codeberg.org/daudix/duckquill/issues/101#issuecomment-2377169
	let searchSetup = false;
	let fuse;

	async function initIndex() {
		if (searchSetup) return;

		let url = document.getElementById("search-index").textContent.trim();
		url = url.replace(/([^:]\/)\/+/g, "$1");
		let response = await fetch(url);

		if (!response.ok) {
			const fallbackUrl = url.replace(/\/[a-z]{2}\/search_index/, "/search_index");
			if (fallbackUrl !== url) {
				response = await fetch(fallbackUrl);
			}
		}

		if (!response.ok) {
			console.error(`Search index could not be loaded (${response.status}) from ${url}`);
			return;
		}

		function removeDiacritics(str) {
			return str ? str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() : "";
		}

		const options = {
			includeScore: false,
			includeMatches: true,
			ignoreLocation: true,
			threshold: 0.35,
			minMatchCharLength: 2,
			keys: [
				{ name: "title", weight: 3 },
				{ name: "description", weight: 2 },
				{ name: "body", weight: 1 }
			],
			getFn: (obj, path) => {
				const val = Fuse.config.getFn(obj, path);
				return typeof val === "string" ? removeDiacritics(val) : val;
			}
		};

		fuse = new Fuse(await response.json(), options);
		searchSetup = true;

		console.log("Search index initialized successfully");
	}

	function toggleSearch() {
		initIndex();
		const searchBar = document.getElementById("search-bar");
		const searchContainer = document.getElementById("search-container");
		const isActive = searchContainer.classList.toggle("active");
		if (isActive) {
			searchBar.removeAttribute("disabled");
			searchBar.focus();
		} else {
			searchBar.setAttribute("disabled", "");
			searchBar.blur();
		}
	}

	function escapeHtml(str) {
		return String(str ?? "")
			.replace(/&/g, "&amp;")
			.replace(/</g, "&lt;")
			.replace(/>/g, "&gt;")
			.replace(/"/g, "&quot;")
			.replace(/'/g, "&#39;");
	}

	function getSectionLabel(item) {
		if (item && item.sectionLabel) return item.sectionLabel;
		const isCs = (document.documentElement.lang || "").toLowerCase().startsWith("cs");
		const url = (item && item.url) || "";
		if (url.includes("/blog/")) return "Blog";
		if (url.includes("/projects/")) {
			const clean = url.replace(/^\/cs/, "").replace(/\/$/, "");
			return clean === "/projects" ? (isCs ? "Projekty" : "Projects") : (isCs ? "Projekt" : "Project");
		}
		if (url.includes("/interests/")) return isCs ? "Co mě baví" : "Interests";
		if (url.includes("/interesting/")) return isCs ? "Zajímavosti" : "Interesting";
		if (url.includes("/about/")) return isCs ? "O mně" : "About";
		return isCs ? "Úvod" : "Home";
	}

	function resetSelection(searchResults) {
		if (!searchResults) return;
		searchResults.querySelectorAll(".search-result.item").forEach((el) => {
			el.classList.remove("selected");
			el.setAttribute("aria-selected", "false");
		});
	}

	function closeSearch() {
		const searchBar = document.getElementById("search-bar");
		const searchContainer = document.getElementById("search-container");
		const searchResults = document.getElementById("search-results");
		resetSelection(searchResults);
		if (searchContainer && searchContainer.classList.contains("active")) {
			searchContainer.classList.remove("active");
			if (searchBar) {
				searchBar.setAttribute("disabled", "");
				searchBar.blur();
			}
		}
	}

	function debounce(actual_fn, wait) {
		let timeoutId;

		return (...args) => {
			clearTimeout(timeoutId);

			timeoutId = setTimeout(() => {
				actual_fn(...args);
			}, wait);
		};
	}

	function initSearch() {
		const searchBar = document.getElementById("search-bar");
		const searchResults = document.getElementById("search-results");
		const searchContainer = document.getElementById("search-container");
		const MAX_ITEMS = 10;
		const MAX_RESULTS = 4;
		let activeIndex = -1;

		function removeDiacritics(str) {
			return str ? str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() : "";
		}

		function setSelected(index) {
			const items = [...searchResults.querySelectorAll(".search-result.item")];
			if (items.length === 0) {
				activeIndex = -1;
				return;
			}
			activeIndex = ((index % items.length) + items.length) % items.length;
			items.forEach((el, idx) => {
				const isSel = idx === activeIndex;
				el.classList.toggle("selected", isSel);
				el.setAttribute("aria-selected", isSel ? "true" : "false");
				if (isSel) {
					el.scrollIntoView({ block: "nearest" });
				}
			});
		}

		function renderResults() {
			if (!fuse) return;
			const rawVal = searchBar.value.trim();
			activeIndex = -1;
			if (!rawVal) {
				searchResults.innerHTML = "";
				searchResults.style.display = "none";
				return;
			}
			const searchVal = removeDiacritics(rawVal);
			const results = fuse.search(searchVal, { limit: MAX_ITEMS });

			let html = "";
			for (const result of results) {
				html += makeTeaser(result, rawVal);
			}
			searchResults.innerHTML = html;

			if (html) {
				searchResults.style.display = "flex";
				searchResults.setAttribute("role", "listbox");
			} else {
				searchResults.style.display = "none";
			}
		}

		searchBar.addEventListener("input", renderResults);

		searchBar.addEventListener("keydown", (e) => {
			const items = searchResults ? [...searchResults.querySelectorAll(".search-result.item")] : [];
			if (e.key === "ArrowDown") {
				if (items.length === 0) return;
				e.preventDefault();
				setSelected(activeIndex < 0 ? 0 : activeIndex + 1);
			} else if (e.key === "ArrowUp") {
				if (items.length === 0) return;
				e.preventDefault();
				setSelected(activeIndex <= 0 ? items.length - 1 : activeIndex - 1);
			} else if (e.key === "Enter") {
				if (items.length === 0) return;
				e.preventDefault();
				const targetItem = items[activeIndex >= 0 ? activeIndex : 0];
				const link = targetItem ? targetItem.querySelector("a.result-title") : null;
				if (link && link.href) {
					window.location.href = link.href;
				}
			}
		});

		searchResults.addEventListener("click", (e) => {
			const item = e.target.closest(".search-result.item");
			if (!item) return;
			if (e.target.closest("a")) return;
			const link = item.querySelector("a.result-title");
			if (link && link.href) {
				window.location.href = link.href;
			}
		});

		function makeTeaser(result, rawVal) {
			const TEASER_SIZE = 35;
			const sectionLabel = getSectionLabel(result.item);
			let output = `<div class="search-result item" role="option" aria-selected="false"><div class="result-header"><a class="result-title" href="${escapeHtml(result.item.url)}">${escapeHtml(result.item.title)}</a>`;
			if (sectionLabel) {
				output += `<span class="result-section">${escapeHtml(sectionLabel)}</span>`;
			}
			output += "</div>";

			if (result.matches && result.matches.length > 0) {
				for (const match of result.matches) {
					if (match.key === "title") continue;

					const indices = match.indices.sort((a, b) => Math.abs(a[1] - a[0] - rawVal.length) - Math.abs(b[1] - b[0] - rawVal.length)).slice(0, MAX_RESULTS);
					const value = match.value;

					for (const ind of indices) {
						const start = Math.max(0, ind[0] - TEASER_SIZE);
						const end = Math.min(value.length - 1, ind[1] + TEASER_SIZE);
						output += "<span>"
							+ escapeHtml(value.substring(start, ind[0]))
							+ `<strong>${escapeHtml(value.substring(ind[0], ind[1] + 1))}</strong>`
							+ escapeHtml(value.substring(ind[1] + 1, end))
							+ "</span>";
					}

					if (match.indices.length > MAX_RESULTS) {
						const moreMatchesEl = document.getElementById("more-matches-text");
						const moreMatchesText = moreMatchesEl ? moreMatchesEl.textContent : "+$MATCHES more";
						output += `<span class="more-matches">${escapeHtml(moreMatchesText)}</span>`.replace("$MATCHES", `+${match.indices.length - MAX_RESULTS}`);
					}
				}
			}
			return output + "</div>";
		}

		const searchToggle = document.getElementById("search-toggle");
		document.addEventListener("click", function (event) {
			if (
				searchContainer &&
				searchContainer.classList.contains("active") &&
				!searchContainer.contains(event.target) &&
				(!searchToggle || !searchToggle.contains(event.target))
			) {
				closeSearch();
			}
		}, { passive: true });

		if (searchToggle) {
			searchToggle.addEventListener("click", toggleSearch);
		}
	}

	if (document.readyState === "complete" ||
		(document.readyState !== "loading" && !document.documentElement.doScroll))
		initSearch();
	else
		document.addEventListener("DOMContentLoaded", initSearch);
