// Home Plans Gallery Application - Refactored with ES6 Modules
import {
  escapeHtml,
  convertSize,
  getImagePath,
  getPlaceholderSVG,
  highlightSearchTerm,
} from "./modules/Utilities.js";
import {
  showLoading,
  showError,
  updateResultCount,
  updateActiveCategory,
  setupRangeSlider,
  toggleUnits,
  checkPendingChanges,
  syncFilterUI,
} from "./modules/UIHelpers.js";
import {
  openProjectModal,
  toggleModalImage,
  updateModalToggleButtons,
} from "./modules/ModalManager.js";
import {
  renderProjects,
  createProjectCard,
  toggleImage,
  showWelcomeMessage,
} from "./modules/ProjectRenderer.js";
import {
  applyFilters,
  sortProjects,
  populateCollectionsFilter,
  getDefaultFilters,
  resetFilterUI,
  handleFilterChange,
  handleSortChange,
  handleSearch,
  clearSearch,
} from "./modules/FilterManager.js";

class HomePlansGallery {
  constructor() {
    this.categories = [
      "C-01_C-02_merged",
      "C-05",
      "C-06",
      "C-07",
      "C-08",
      "C-09",
      "C-10",
      "C-11",
      "C-12",
      "C-13",
      "C-18",
    ];
    // Map category codes to display names based on collection_name
    this.categoryDisplayNames = {
      "C-01_C-02_merged": "Home (Merged)",
      "C-05": "Bathroom",
      "C-06": "Gym",
      "C-07": "Office",
      "C-08": "Restaurant",
      "C-09": "Site Plans",
      "C-10": "Hotel",
      "C-11": "Kitchen",
      "C-12": "Events",
      "C-13": "Bedroom",
      "C-18": "Accessible",
    };
    this.currentCategory = null;
    this.currentProjects = [];
    this.allCategoriesProjects = []; // Cache for all categories data
    this.imageStates = {}; // Track 2D/3D state for each project
    this.modalImageState = {}; // Track modal image state
    this.currentModalProject = null;
    this.filteredProjects = []; // Store filtered results
    this.searchTerm = "";
    this.useImperialUnits = false; // Track unit conversion
    this.isFilterMode = false; // Track if we're in independent filter mode

    // Applied filters (what's currently being used)
    this.appliedFilters = getDefaultFilters();

    // Pending filters (what user has changed but not applied)
    this.pendingFilters = { ...this.appliedFilters };

    this.init();
  }

  init() {
    this.setupEventListeners();
    this.populateCategories();
    showWelcomeMessage();
  }

  setupEventListeners() {
    // Tab switching
    const categoriesTab = document.getElementById("categoriesTab");
    const filtersTab = document.getElementById("filtersTab");

    if (categoriesTab) {
      categoriesTab.addEventListener("click", () =>
        this.switchTab("categories"),
      );
    }

    if (filtersTab) {
      filtersTab.addEventListener("click", () => this.switchTab("filters"));
    }

    // Mobile menu toggle
    const mobileMenuToggle = document.getElementById("mobileMenuToggle");
    const closeSidebar = document.getElementById("closeSidebar");
    const sidebar = document.getElementById("sidebar");
    const sidebarOverlay = document.getElementById("sidebarOverlay");

    if (mobileMenuToggle) {
      mobileMenuToggle.addEventListener("click", () => {
        sidebar.classList.add("show");
        sidebarOverlay.classList.add("show");
      });
    }

    if (closeSidebar) {
      closeSidebar.addEventListener("click", () => {
        sidebar.classList.remove("show");
        sidebarOverlay.classList.remove("show");
      });
    }

    if (sidebarOverlay) {
      sidebarOverlay.addEventListener("click", () => {
        sidebar.classList.remove("show");
        sidebarOverlay.classList.remove("show");
      });
    }

    // Modal toggle buttons
    const modalToggle2D = document.getElementById("modalToggle2D");
    const modalToggle3D = document.getElementById("modalToggle3D");

    if (modalToggle2D) {
      modalToggle2D.addEventListener("click", () =>
        this.toggleModalImage(false),
      );
    }

    if (modalToggle3D) {
      modalToggle3D.addEventListener("click", () =>
        this.toggleModalImage(true),
      );
    }

    // Search and filter event listeners
    const searchInput = document.getElementById("searchInput");
    const clearSearchBtn = document.getElementById("clearSearch");
    const sortSelect = document.getElementById("sortSelect");
    const applyFilters = document.getElementById("applyFilters");
    const resetFilters = document.getElementById("resetFilters");
    const unitToggle = document.getElementById("unitToggle");

    if (searchInput) {
      searchInput.addEventListener("input", () => this.handleSearch());
    }

    if (clearSearchBtn) {
      clearSearchBtn.addEventListener("click", () => this.clearSearch());
    }

    if (sortSelect) {
      sortSelect.addEventListener("change", () => this.handleSort());
    }

    if (applyFilters) {
      applyFilters.addEventListener("click", () => this.applyFilters());
    }

    if (resetFilters) {
      resetFilters.addEventListener("click", () => this.resetAllFilters());
    }

    if (unitToggle) {
      unitToggle.addEventListener("change", () => this.toggleUnits());
    }

    // Range slider event listeners
    this.setupRangeSlider();

    // Filter inputs - now track pending changes instead of auto-applying
    const bedFilter = document.getElementById("bedFilter");
    const bathFilter = document.getElementById("bathFilter");
    const collectionFilter = document.getElementById("collectionFilter");

    [bedFilter, bathFilter, collectionFilter].forEach((input) => {
      if (input) {
        input.addEventListener("change", () => this.handleFilterChange());
      }
    });
  }

  populateCategories() {
    const categoryList = document.getElementById("categoryList");
    if (!categoryList) return;

    categoryList.innerHTML = "";

    this.categories.forEach((category) => {
      const button = document.createElement("button");
      button.className = "list-group-item list-group-item-action";
      button.textContent = this.categoryDisplayNames[category] || category;
      button.setAttribute("data-category", category); // Store original code for loading
      button.addEventListener("click", () => this.loadCategory(category));
      categoryList.appendChild(button);
    });
  }

  switchTab(tab) {
    const categoriesTab = document.getElementById("categoriesTab");
    const filtersTab = document.getElementById("filtersTab");
    const categoriesPanel = document.getElementById("categoriesPanel");
    const filtersPanel = document.getElementById("filtersPanel");
    const mainFiltersSection = document.getElementById("mainFiltersSection");
    const searchScopeIndicator = document.getElementById(
      "searchScopeIndicator",
    );

    // Update tab states
    if (tab === "categories") {
      categoriesTab?.classList.add("active");
      filtersTab?.classList.remove("active");
      categoriesPanel?.classList.remove("d-none");
      filtersPanel?.classList.add("d-none");
      mainFiltersSection?.classList.add("d-none");
      this.isFilterMode = false;
    } else if (tab === "filters") {
      categoriesTab?.classList.remove("active");
      filtersTab?.classList.add("active");
      categoriesPanel?.classList.add("d-none");
      filtersPanel?.classList.remove("d-none");
      mainFiltersSection?.classList.remove("d-none");
      this.isFilterMode = true;

      // Update search scope indicator
      if (searchScopeIndicator) {
        searchScopeIndicator.textContent = "Searching across all categories";
      }

      // Load all categories data when switching to filters tab
      this.loadAllCategoriesForFilters();
    }
  }

  async loadCategory(category) {
    // Update active state
    updateActiveCategory(category);
    this.isFilterMode = false;

    // Show loading
    showLoading();

    try {
      // Load JSON data
      const response = await fetch(
        `../../data/json/home_plans_${category}.json`,
      );
      if (!response.ok) {
        throw new Error(`Failed to load ${category}: ${response.statusText}`);
      }

      const data = await response.json();
      this.currentProjects = data.projects || [];
      this.currentCategory = category;

      // Update page title
      const pageTitle = document.getElementById("pageTitle");
      if (pageTitle) {
        const displayName = this.categoryDisplayNames[category] || category;
        pageTitle.textContent = `${displayName} - ${this.currentProjects.length} Plans`;
      }

      // Initialize filtered projects
      this.filteredProjects = [...this.currentProjects];

      // Populate collections filter (category-specific)
      populateCollectionsFilter(this.currentProjects, false);

      // Sync filter UI with current state
      syncFilterUI(this.pendingFilters);

      // Apply any existing filters
      this.applyFilters();

      // Render projects
      this.renderProjects();
    } catch (error) {
      showError(`Error loading ${category}: ${error.message}`);
      console.error("Load error:", error);
    }
  }

  async loadAllCategoriesForFilters() {
    showLoading();
    this.currentCategory = "all";
    this.isFilterMode = true;

    // Use cached data if available
    if (this.allCategoriesProjects.length > 0) {
      this.currentProjects = this.allCategoriesProjects;
      this.filteredProjects = [...this.currentProjects];

      // Update page title
      const pageTitle = document.getElementById("pageTitle");
      if (pageTitle) {
        pageTitle.textContent = `All Categories - ${this.currentProjects.length} Plans`;
      }

      // Populate collections filter with all collections
      populateCollectionsFilter(this.currentProjects, true);

      // Sync filter UI with current state
      syncFilterUI(this.pendingFilters);

      // Apply any existing filters
      this.applyFilters();

      // Render projects
      this.renderProjects();
      return;
    }

    try {
      // Load all category data in parallel
      const promises = this.categories.map(async (category) => {
        const response = await fetch(
          `../../data/json/home_plans_${category}.json`,
        );
        if (!response.ok) return [];
        const data = await response.json();
        return data.projects || [];
      });

      const results = await Promise.all(promises);
      const allProjects = results.flat();

      // Remove duplicates by keeping only the first occurrence of each project ID
      const uniqueProjectsMap = new Map();
      for (const project of allProjects) {
        if (!uniqueProjectsMap.has(project.id)) {
          uniqueProjectsMap.set(project.id, project);
        }
      }

      this.allCategoriesProjects = Array.from(uniqueProjectsMap.values());
      this.currentProjects = this.allCategoriesProjects;
      this.filteredProjects = [...this.currentProjects];

      // Update page title
      const pageTitle = document.getElementById("pageTitle");
      if (pageTitle) {
        pageTitle.textContent = `All Categories - ${this.currentProjects.length} Plans`;
      }

      // Populate collections filter with all collections
      populateCollectionsFilter(this.currentProjects, true);

      // Sync filter UI with current state
      syncFilterUI(this.pendingFilters);

      // Apply any existing filters
      this.applyFilters();

      // Render projects
      this.renderProjects();
    } catch (error) {
      showError(`Error loading all categories: ${error.message}`);
      console.error("Load error:", error);
    }
  }

  renderProjects() {
    renderProjects(
      this.filteredProjects,
      this.currentProjects,
      this.imageStates,
      this.searchTerm,
      this.useImperialUnits,
      this.currentCategory,
    );
  }

  toggleImage(projectId, button) {
    const project = this.currentProjects.find((p) => p.id === projectId);
    toggleImage(
      projectId,
      button,
      this.imageStates,
      this.currentCategory,
      project,
    );
  }

  openProjectModal(projectId) {
    const project = this.currentProjects.find((p) => p.id === projectId);
    if (!project) return;

    this.currentModalProject = project;

    // Set initial modal image state
    const is3D =
      this.modalImageState[projectId] !== undefined
        ? this.modalImageState[projectId]
        : true;

    // Open modal using imported function
    openProjectModal(project, is3D, this.useImperialUnits);
  }

  toggleModalImage(is3D) {
    if (!this.currentModalProject) return;

    const projectId = this.currentModalProject.id;
    this.modalImageState[projectId] = is3D;

    toggleModalImage(is3D, this.currentModalProject);
  }

  // Search and Filter Methods
  handleSearch() {
    this.searchTerm = handleSearch();
    this.applyFilters();
  }

  clearSearch() {
    clearSearch();
    this.searchTerm = "";
    this.applyFilters();
  }

  handleSort() {
    this.pendingFilters = handleSortChange(this.pendingFilters);
    // Apply sort immediately since it's a UI preference
    this.applyFilters();
  }

  applyFilters() {
    // Move pending filters to applied filters
    this.appliedFilters = { ...this.pendingFilters };

    // Apply filters using applied values
    this.filteredProjects = applyFilters(
      this.currentProjects,
      this.appliedFilters,
      this.searchTerm,
    );

    // Apply sorting
    this.filteredProjects = sortProjects(
      this.filteredProjects,
      this.appliedFilters.sortBy,
    );

    // Render results
    this.renderProjects();

    // Update UI states
    checkPendingChanges(this.appliedFilters, this.pendingFilters);
  }

  resetAllFilters() {
    // Reset search
    this.clearSearch();

    // Reset filter inputs
    resetFilterUI();

    // Reset filters object
    this.appliedFilters = getDefaultFilters();
    this.pendingFilters = { ...this.appliedFilters };

    // Update range slider display
    this.setupRangeSlider();

    // Sync UI with reset values
    syncFilterUI(this.pendingFilters);

    // Apply reset
    this.applyFilters();
  }

  handleFilterChange() {
    this.pendingFilters = handleFilterChange(this.pendingFilters);
    checkPendingChanges(this.appliedFilters, this.pendingFilters);
  }

  setupRangeSlider() {
    setupRangeSlider({
      useImperialUnits: this.useImperialUnits,
      onSizeChange: (min, max) => {
        this.pendingFilters.minSize = min;
        this.pendingFilters.maxSize = max;
      },
      onPendingChange: () => {
        checkPendingChanges(this.appliedFilters, this.pendingFilters);
      },
    });
  }

  toggleUnits() {
    this.useImperialUnits = !this.useImperialUnits;

    // Update unit labels
    toggleUnits(this.useImperialUnits, this.currentModalProject);

    // Update range slider displays
    this.setupRangeSlider();

    // Re-render projects with new units
    this.renderProjects();
  }
}

// Initialize the gallery when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  window.gallery = new HomePlansGallery();
});
