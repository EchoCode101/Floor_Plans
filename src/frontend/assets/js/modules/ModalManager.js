// Modal Manager for Home Plans Gallery
// Handles project modal functionality

import { getImagePath, convertSize } from "./Utilities.js";

/**
 * Open project modal with project details
 * @param {Object} project - Project data
 * @param {boolean} is3D - Whether to show 3D view
 * @param {boolean} useImperialUnits - Whether to use imperial units
 * @returns {Object} - Current modal project
 */
export function openProjectModal(
  project,
  is3D = true,
  useImperialUnits = false,
) {
  // Update modal content
  document.getElementById("modalTitle").textContent = project.title || "";
  document.getElementById("modalBeds").textContent = project.bed_count || 0;
  document.getElementById("modalBaths").textContent =
    project.full_bath_count || 0;
  document.getElementById("modalSize").textContent = convertSize(
    project.size_metric || 0,
    useImperialUnits,
  );
  document.getElementById("modalCollection").textContent =
    project.collection_name || "";
  document.getElementById("modalDescription").textContent =
    project.floor_plan_2d_image_title ||
    project.floor_plan_3d_image_title ||
    "";

  // Set modal image
  const modalImage = document.getElementById("modalImage");
  modalImage.src = getImagePath(
    project.id,
    is3D,
    "all",
    project.collection_name,
  );
  modalImage.alt = project.floor_plan_2d_image_alt || project.title;

  // Update toggle button states
  updateModalToggleButtons(is3D);

  // Show modal
  const modal = new bootstrap.Modal(document.getElementById("projectModal"));
  modal.show();

  return project;
}

/**
 * Toggle modal image between 2D and 3D
 * @param {boolean} is3D - Whether to show 3D view
 * @param {Object} currentModalProject - Current modal project
 */
export function toggleModalImage(is3D, currentModalProject) {
  if (!currentModalProject) return;

  const modalImage = document.getElementById("modalImage");
  modalImage.src = getImagePath(
    currentModalProject.id,
    is3D,
    "all",
    currentModalProject.collection_name,
  );
  modalImage.alt = is3D
    ? currentModalProject.floor_plan_3d_image_alt || currentModalProject.title
    : currentModalProject.floor_plan_2d_image_alt || currentModalProject.title;

  updateModalToggleButtons(is3D);
}

/**
 * Update modal toggle button states
 * @param {boolean} is3D - Whether 3D view is active
 */
export function updateModalToggleButtons(is3D) {
  const toggle2D = document.getElementById("modalToggle2D");
  const toggle3D = document.getElementById("modalToggle3D");

  if (is3D) {
    toggle2D.classList.remove("active");
    toggle3D.classList.add("active");
  } else {
    toggle2D.classList.add("active");
    toggle3D.classList.remove("active");
  }
}

/**
 * Get current category from the active category button
 * @returns {string} - Current category code
 */
function getCurrentCategory() {
  const activeButton = document.querySelector(
    "#categoryList .list-group-item.active",
  );
  return activeButton ? activeButton.getAttribute("data-category") : null;
}
