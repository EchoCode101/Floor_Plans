// Project Renderer for Home Plans Gallery
// Handles project card creation and rendering

import {
  getImagePath,
  getPlaceholderSVG,
  escapeHtml,
  highlightSearchTerm,
  convertSize,
} from "./Utilities.js";
import { showLoading, showError, updateResultCount } from "./UIHelpers.js";

/**
 * Render projects grid
 * @param {Array} projectsToRender - Projects to render
 * @param {Array} currentProjects - All current projects
 * @param {Object} imageStates - Image state tracking
 * @param {string} searchTerm - Current search term
 * @param {boolean} useImperialUnits - Whether to use imperial units
 * @param {string} currentCategory - Current category
 */
export function renderProjects(
  projectsToRender,
  currentProjects,
  imageStates,
  searchTerm,
  useImperialUnits,
  currentCategory,
) {
  const loadingIndicator = document.getElementById("loadingIndicator");
  const projectsGrid = document.getElementById("projectsGrid");
  const errorMessage = document.getElementById("errorMessage");

  if (loadingIndicator) loadingIndicator.style.display = "none";
  if (errorMessage) errorMessage.style.display = "none";

  if (!projectsGrid) return;

  const projects = projectsToRender;

  if (projects.length === 0) {
    projectsGrid.innerHTML = `
      <div class="col-12 text-center py-5">
        <i class="bi bi-search display-1 text-muted mb-3"></i>
        <h4 class="text-muted">No projects found</h4>
        <p class="text-muted">Try adjusting your search or filters</p>
      </div>
    `;
    updateResultCount(0, currentProjects.length);
    return;
  }

  projectsGrid.innerHTML = "";
  projectsGrid.style.display = "flex";

  projects.forEach((project, index) => {
    const card = createProjectCard(
      project,
      index,
      imageStates,
      searchTerm,
      useImperialUnits,
      currentCategory,
    );
    projectsGrid.appendChild(card);
  });

  updateResultCount(projects.length, currentProjects.length);
}

/**
 * Create project card element
 * @param {Object} project - Project data
 * @param {number} index - Project index for animation
 * @param {Object} imageStates - Image state tracking
 * @param {string} searchTerm - Current search term
 * @param {boolean} useImperialUnits - Whether to use imperial units
 * @param {string} currentCategory - Current category
 * @returns {HTMLElement} - Project card element
 */
export function createProjectCard(
  project,
  index,
  imageStates,
  searchTerm,
  useImperialUnits,
  currentCategory,
) {
  const col = document.createElement("div");
  col.className = "col-md-6 col-lg-4 fade-in";
  col.style.animationDelay = `${index * 0.05}s`;

  const projectId = project.id;
  const is3D =
    imageStates[projectId] !== undefined ? imageStates[projectId] : true;

  col.innerHTML = `
    <div class="card project-card h-100" onclick="gallery.openProjectModal(${projectId})" style="cursor: pointer;">
      <div class="card-img-container">
        <button class="btn btn-sm btn-primary toggle-view-btn" 
                onclick="event.stopPropagation(); gallery.toggleImage(${projectId}, this)"
                title="Toggle 2D/3D view">
          <i class="bi bi-${is3D ? "box" : "square"}"></i>
          ${is3D ? "3D" : "2D"}
        </button>
        <img src="${getImagePath(projectId, is3D, currentCategory, project.collection_name)}" 
             alt="${project.floor_plan_2d_image_alt || project.title}"
             class="card-img-top project-image"
             onerror="this.onerror=null; this.src='data:image/svg+xml;base64,${getPlaceholderSVG()}'"
             loading="lazy">
      </div>
      <div class="project-info">
        <h5 class="project-title">${highlightSearchTerm(escapeHtml(project.title), searchTerm)}</h5>
        <p class="project-specs">
          <i class="bi bi-door-open"></i>${project.bed_count || 0} Beds
          <!-- <i class="bi bi-droplet"></i>${project.full_bath_count || 0} Baths -->
          <span class="ms-2"><i class="bi bi-droplet"></i>${project.full_bath_count || 0} Baths</span>
          <span class="ms-2"><i class="bi bi-rulers"></i>${convertSize(project.size_metric || 0, useImperialUnits)} ${useImperialUnits ? "ft²" : "m²"}</span>
        </p>
        <div class="d-flex justify-content-between align-items-center mt-3">
            <small class="text-muted">${highlightSearchTerm(escapeHtml(project.collection_name || ""), searchTerm)}</small>
            <span class="badge bg-light text-dark border">
                ${project.id}
            </span>
        </div>
      </div>
    </div>
  `;

  return col;
}

/**
 * Toggle project image between 2D and 3D
 * @param {number} projectId - Project ID
 * @param {HTMLElement} button - The clicked button element
 * @param {Object} imageStates - Image state tracking
 * @param {string} currentCategory - Current category
 * @param {Object} project - Project data for collection name
 */
export function toggleImage(
  projectId,
  button,
  imageStates,
  currentCategory,
  project,
) {
  // Find the image within the same card as the clicked button
  const card = button.closest(".project-card");
  if (!card) return;

  const img = card.querySelector(".project-image");
  if (!img) return;

  // Determine current state from the displayed image or button
  let currentState;
  if (imageStates[projectId] !== undefined) {
    currentState = imageStates[projectId];
  } else {
    // If not set yet, determine from current button content (3D shows "box", 2D shows "square")
    currentState = button.innerHTML.includes("box");
  }

  // Toggle to the opposite state
  const newState = !currentState;
  imageStates[projectId] = newState;

  const newSrc = getImagePath(
    projectId,
    newState,
    currentCategory,
    project.collection_name,
  );

  // Add loading state
  img.classList.add("loading");

  // Update image
  img.onload = () => img.classList.remove("loading");
  img.onerror = () => {
    img.classList.remove("loading");
    img.classList.add("error");
  };
  img.src = newSrc;

  // Update button
  button.innerHTML = `
    <i class="bi bi-${newState ? "box" : "square"}"></i>
    ${newState ? "3D" : "2D"}
  `;
}

/**
 * Show welcome message when no category is selected
 */
export function showWelcomeMessage() {
  const projectsGrid = document.getElementById("projectsGrid");
  const pageTitle = document.getElementById("pageTitle");

  if (pageTitle) pageTitle.textContent = "Home Plans Gallery";

  if (projectsGrid) {
    projectsGrid.innerHTML = `
      <div class="col-12 text-center py-5">
        <i class="bi bi-house-door display-1 text-muted mb-3"></i>
        <h3 class="text-muted">Welcome to Home Plans Gallery</h3>
        <p class="text-muted">Select a category from the sidebar to browse home plans</p>
      </div>
    `;
  }
}
