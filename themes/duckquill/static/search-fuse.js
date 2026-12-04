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

	function closeSearch() {
		const searchBar = document.getElementById("search-bar");
		const searchContainer = document.getElementById("search-container");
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
	};

	function initSearch() {
		const searchBar = document.getElementById("search-bar");
		const searchResults = document.getElementById("search-results");
		const searchContainer = document.getElementById("search-container");
		const MAX_ITEMS = 10;
		const MAX_RESULTS = 4;

		function removeDiacritics(str) {
			return str ? str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() : "";
		}

		searchBar.addEventListener("keyup", (e) => {
			if (!fuse) return;
			const rawVal = searchBar.value.trim();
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
			} else {
				searchResults.style.display = "none";
			}
		});

		function makeTeaser(result, rawVal) {
			const TEASER_SIZE = 35;
			let output = `<div class="search-result item"><a class="result-title" href="${result.item.url}">${result.item.title}</a>`;

			if (result.matches && result.matches.length > 0) {
				for (const match of result.matches) {
					if (match.key === "title") continue;

					const indices = match.indices.sort((a, b) => Math.abs(a[1] - a[0] - rawVal.length) - Math.abs(b[1] - b[0] - rawVal.length)).slice(0, MAX_RESULTS);
					const value = match.value;

					for (const ind of indices) {
						const start = Math.max(0, ind[0] - TEASER_SIZE);
						const end = Math.min(value.length - 1, ind[1] + TEASER_SIZE);
						output += "<span>"
							+ value.substring(start, ind[0])
							+ `<strong>${value.substring(ind[0], ind[1] + 1)}</strong>`
							+ value.substring(ind[1] + 1, end)
							+ "</span>";
					}

					if (match.indices.length > MAX_RESULTS) {
						const moreMatchesEl = document.getElementById("more-matches-text");
						const moreMatchesText = moreMatchesEl ? moreMatchesEl.textContent : "+$MATCHES more";
						output += `<span class="more-matches">${moreMatchesText}</span>`.replace("$MATCHES", `+${match.indices.length - MAX_RESULTS}`);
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
