// Filter Manager for Home Plans Gallery
// Handles search, filtering, and sorting functionality

/**
 * Apply filters to projects
 * @param {Array} projects - All projects to filter
 * @param {Object} filters - Filter criteria
 * @param {string} searchTerm - Search term
 * @returns {Array} - Filtered projects
 */
export function applyFilters(projects, filters, searchTerm) {
  return projects.filter((project) => {
    // Search filter
    if (searchTerm) {
      const searchableText = `${project.title || ""} ${
        project.collection_name || ""
      } ${project.floor_plan_2d_image_title || ""} ${
        project.floor_plan_3d_image_title || ""
      }`.toLowerCase();
      if (!searchableText.includes(searchTerm)) {
        return false;
      }
    }

    // Beds filter
    if (filters.beds) {
      if (filters.beds === "5+") {
        if ((project.bed_count || 0) < 5) return false;
      } else {
        if ((project.bed_count || 0) !== parseInt(filters.beds)) return false;
      }
    }

    // Baths filter
    if (filters.baths) {
      if (filters.baths === "4+") {
        if ((project.full_bath_count || 0) < 4) return false;
      } else {
        if ((project.full_bath_count || 0) !== parseInt(filters.baths))
          return false;
      }
    }

    // Size filter (always work with metric internally)
    const size = parseFloat(project.size_metric) || 0;
    if (filters.minSize && size < filters.minSize) return false;
    if (filters.maxSize && size > filters.maxSize) return false;

    // Collection filter - handle empty string as "any collection"
    if (filters.collection && filters.collection !== "") {
      if (project.collection_name !== filters.collection) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Sort projects by specified criteria
 * @param {Array} projects - Projects to sort
 * @param {string} sortBy - Sort criteria
 * @returns {Array} - Sorted projects
 */
export function sortProjects(projects, sortBy) {
  const sortedProjects = [...projects];

  sortedProjects.sort((a, b) => {
    switch (sortBy) {
      case "title":
        return (a.title || "").localeCompare(b.title || "");
      case "size-asc":
        return (
          (parseFloat(a.size_metric) || 0) - (parseFloat(b.size_metric) || 0)
        );
      case "size-desc":
        return (
          (parseFloat(b.size_metric) || 0) - (parseFloat(a.size_metric) || 0)
        );
      case "beds":
        return (b.bed_count || 0) - (a.bed_count || 0);
      case "baths":
        return (b.full_bath_count || 0) - (a.full_bath_count || 0);
      default:
        return 0;
    }
  });

  return sortedProjects;
}

/**
 * Populate collections filter dropdown
 * @param {Array} projects - Current projects
 * @param {boolean} useGlobalCollections - Whether to use all available collections
 */
export function populateCollectionsFilter(
  projects,
  useGlobalCollections = false,
) {
  const collectionFilter = document.getElementById("collectionFilter");
  if (!collectionFilter) return;

  let collections;

  if (useGlobalCollections) {
    // Use all available collections from all categories
    collections = [
      "Home",
      "Bathroom",
      "Bedroom",
      "Events",
      "Gym",
      "Hotel",
      "Kitchen",
      "Office",
      "Restaurant",
      "Site Plans",
      "Accessible",
    ];
  } else {
    // Get collections from current projects
    collections = [
      ...new Set(projects.map((p) => p.collection_name).filter(Boolean)),
    ];
  }

  collections.sort();

  // Clear existing options except the first one
  collectionFilter.innerHTML = '<option value="">Any Collection</option>';

  // Add collection options
  collections.forEach((collection) => {
    const option = document.createElement("option");
    option.value = collection;
    option.textContent = collection;
    collectionFilter.appendChild(option);
  });
}

/**
 * Reset all filters to default values
 * @returns {Object} - Default filter object
 */
export function getDefaultFilters() {
  return {
    beds: "",
    baths: "",
    minSize: 0,
    maxSize: 1200,
    collection: "",
    sortBy: "title",
  };
}

/**
 * Reset filter UI elements to default values
 */
export function resetFilterUI() {
  const bedFilter = document.getElementById("bedFilter");
  const bathFilter = document.getElementById("bathFilter");
  const minSizeSlider = document.getElementById("minSizeSlider");
  const maxSizeSlider = document.getElementById("maxSizeSlider");
  const collectionFilter = document.getElementById("collectionFilter");
  const sortSelect = document.getElementById("sortSelect");

  if (bedFilter) bedFilter.value = "";
  if (bathFilter) bathFilter.value = "";
  if (minSizeSlider) minSizeSlider.value = "0";
  if (maxSizeSlider) maxSizeSlider.value = "1200";
  if (collectionFilter) collectionFilter.value = "";
  if (sortSelect) sortSelect.value = "title";
}

/**
 * Handle filter input changes
 * @param {Object} pendingFilters - Current pending filters
 * @returns {Object} - Updated pending filters
 */
export function handleFilterChange(pendingFilters) {
  const bedFilter = document.getElementById("bedFilter");
  const bathFilter = document.getElementById("bathFilter");
  const collectionFilter = document.getElementById("collectionFilter");

  const updatedFilters = { ...pendingFilters };

  if (bedFilter) updatedFilters.beds = bedFilter.value;
  if (bathFilter) updatedFilters.baths = bathFilter.value;
  if (collectionFilter) updatedFilters.collection = collectionFilter.value;

  return updatedFilters;
}

/**
 * Handle sort selection change
 * @param {Object} pendingFilters - Current pending filters
 * @returns {Object} - Updated pending filters
 */
export function handleSortChange(pendingFilters) {
  const sortSelect = document.getElementById("sortSelect");
  const updatedFilters = { ...pendingFilters };

  updatedFilters.sortBy = sortSelect ? sortSelect.value : "title";

  return updatedFilters;
}

/**
 * Handle search input
 * @returns {string} - Search term
 */
export function handleSearch() {
  const searchInput = document.getElementById("searchInput");
  return searchInput ? searchInput.value.toLowerCase().trim() : "";
}

/**
 * Clear search input
 */
export function clearSearch() {
  const searchInput = document.getElementById("searchInput");
  if (searchInput) searchInput.value = "";
}
