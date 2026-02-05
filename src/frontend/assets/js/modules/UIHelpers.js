// UI Helper functions for Home Plans Gallery
// DOM manipulation and UI state management

import { convertSize } from "./Utilities.js";

/**
 * Show loading state
 */
export function showLoading() {
  const loadingIndicator = document.getElementById("loadingIndicator");
  const projectsGrid = document.getElementById("projectsGrid");
  const errorMessage = document.getElementById("errorMessage");

  if (loadingIndicator) loadingIndicator.style.display = "block";
  if (projectsGrid) projectsGrid.style.display = "none";
  if (errorMessage) errorMessage.style.display = "none";
}

/**
 * Show error message
 * @param {string} message - Error message to display
 */
export function showError(message) {
  const loadingIndicator = document.getElementById("loadingIndicator");
  const projectsGrid = document.getElementById("projectsGrid");
  const errorMessage = document.getElementById("errorMessage");

  if (loadingIndicator) loadingIndicator.style.display = "none";
  if (projectsGrid) projectsGrid.style.display = "none";
  if (errorMessage) {
    errorMessage.textContent = message;
    errorMessage.style.display = "block";
  }
}

/**
 * Update result count display
 * @param {number} count - Number of results shown
 * @param {number} total - Total number of projects
 */
export function updateResultCount(count, total) {
  const resultCount = document.getElementById("resultCount");
  if (resultCount) {
    resultCount.textContent = `Showing ${count} of ${total} projects`;
  }
}

/**
 * Update active category in sidebar
 * @param {string} category - Category to mark as active
 */
export function updateActiveCategory(category) {
  const buttons = document.querySelectorAll("#categoryList .list-group-item");
  buttons.forEach((btn) => {
    btn.classList.remove("active");
    // Check by data-category attribute instead of text content
    if (btn.getAttribute("data-category") === category) {
      btn.classList.add("active");
    }
  });
}

/**
 * Setup range slider with event listeners
 * @param {Object} config - Configuration object
 * @param {boolean} config.useImperialUnits - Whether to use imperial units
 * @param {Function} config.onSizeChange - Callback for size changes
 * @param {Function} config.onPendingChange - Callback for pending changes
 */
export function setupRangeSlider(config = {}) {
  const minSizeSlider = document.getElementById("minSizeSlider");
  const maxSizeSlider = document.getElementById("maxSizeSlider");
  const minSizeValue = document.getElementById("minSizeValue");
  const maxSizeValue = document.getElementById("maxSizeValue");
  const sizeValue = document.getElementById("sizeValue");
  const rangeProgress = document.querySelector(".range-progress");

  if (minSizeSlider && maxSizeSlider) {
    const updateSizeValue = () => {
      const min = parseInt(minSizeSlider.value) || 0;
      const max = parseInt(maxSizeSlider.value) || 500;

      // Update display values
      if (minSizeValue)
        minSizeValue.textContent = config.useImperialUnits
          ? Math.round(min * 10.764)
          : min;
      if (maxSizeValue)
        maxSizeValue.textContent = config.useImperialUnits
          ? Math.round(max * 10.764)
          : max;

      // Update combined display if exists
      if (sizeValue) {
        const unit = config.useImperialUnits ? "ft²" : "m²";
        sizeValue.textContent = `${min}-${max} ${unit}`;
      }

      // Update range progress bar
      if (rangeProgress) {
        const minPercent = (min / 1200) * 100;
        const maxPercent = (max / 1200) * 100;
        rangeProgress.style.left = `${minPercent}%`;
        rangeProgress.style.right = `${100 - maxPercent}%`;
      }

      // Call callback if provided
      if (config.onSizeChange) {
        config.onSizeChange(min, max);
      }

      if (config.onPendingChange) {
        config.onPendingChange();
      }
    };

    minSizeSlider.addEventListener("input", updateSizeValue);
    maxSizeSlider.addEventListener("input", updateSizeValue);
    updateSizeValue();
  }
}

/**
 * Toggle between metric and imperial units
 * @param {boolean} useImperialUnits - Whether to use imperial units
 * @param {Object} currentModalProject - Current modal project (optional)
 */
export function toggleUnits(useImperialUnits, currentModalProject = null) {
  // Update unit labels
  const unitLabel = document.getElementById("unitLabel");
  const sizeUnitLabel = document.getElementById("sizeUnitLabel");
  const modalSizeUnit = document.getElementById("modalSizeUnit");

  if (unitLabel) unitLabel.textContent = useImperialUnits ? "ft²" : "m²";
  if (sizeUnitLabel)
    sizeUnitLabel.textContent = `(${useImperialUnits ? "ft²" : "m²"})`;
  if (modalSizeUnit)
    modalSizeUnit.textContent = useImperialUnits ? "ft²" : "m²";

  // Update modal if open and project provided
  if (currentModalProject) {
    const modalSize = document.getElementById("modalSize");
    if (modalSize) {
      modalSize.textContent = convertSize(
        currentModalProject.size_metric || 0,
        useImperialUnits,
      );
    }
  }
}

/**
 * Check for pending filter changes and update UI
 * @param {Object} appliedFilters - Currently applied filters
 * @param {Object} pendingFilters - Pending filters
 */
export function checkPendingChanges(appliedFilters, pendingFilters) {
  const hasChanges =
    JSON.stringify(appliedFilters) !== JSON.stringify(pendingFilters);
  const applyFiltersBtn = document.getElementById("applyFilters");

  if (applyFiltersBtn) {
    applyFiltersBtn.disabled = !hasChanges;
    if (hasChanges) {
      applyFiltersBtn.textContent = "Apply Changes";
    } else {
      applyFiltersBtn.textContent = "Apply Filters";
    }
  }
}

/**
 * Sync filter UI with current values
 * @param {Object} filters - Filter values to sync
 */
export function syncFilterUI(filters) {
  const bedFilter = document.getElementById("bedFilter");
  const bathFilter = document.getElementById("bathFilter");
  const collectionFilter = document.getElementById("collectionFilter");
  const sortSelect = document.getElementById("sortSelect");

  if (bedFilter) bedFilter.value = filters.beds;
  if (bathFilter) bathFilter.value = filters.baths;
  if (collectionFilter) collectionFilter.value = filters.collection;
  if (sortSelect) sortSelect.value = filters.sortBy;
}
