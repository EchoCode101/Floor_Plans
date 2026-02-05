// Utility functions for Home Plans Gallery
// Pure functions with no side effects

/**
 * Escape HTML to prevent XSS attacks
 * @param {string} text - Text to escape
 * @returns {string} - Escaped HTML
 */
export function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text || "";
  return div.innerHTML;
}

/**
 * Convert size between metric and imperial units
 * @param {number} size - Size in square meters
 * @param {boolean} useImperialUnits - Whether to convert to square feet
 * @returns {number} - Converted size
 */
export function convertSize(size, useImperialUnits = false) {
  if (useImperialUnits) {
    // Convert square meters to square feet
    return Math.round(size * 10.764);
  }
  return size;
}

/**
 * Generate image path for project
 * @param {number} projectId - Project ID
 * @param {boolean} is3D - Whether to get 3D image
 * @param {string} currentCategory - Current category
 * @param {string} collectionName - Collection name for mapping
 * @returns {string} - Image path
 */
export function getImagePath(projectId, is3D, currentCategory, collectionName) {
  const viewType = is3D ? "3d" : "2d";

  // If currentCategory is "all", map collection name to category code
  if (currentCategory === "all" && collectionName) {
    const collectionToCategory = {
      Home: "C-01_C-02_merged",
      Bathroom: "C-05",
      Bedroom: "C-13",
      Events: "C-12",
      Gym: "C-06",
      Hotel: "C-10",
      Kitchen: "C-11",
      Office: "C-07",
      Restaurant: "C-08",
      "Site Plans": "C-09",
      Accessible: "C-18",
    };

    const categoryCode =
      collectionToCategory[collectionName] || "C-01_C-02_merged";
    return `../../public/images/home_plans_${categoryCode}/${projectId}_${viewType}.jpg`;
  }

  return `../../public/images/home_plans_${currentCategory}/${projectId}_${viewType}.jpg`;
}

/**
 * Generate placeholder SVG for missing images
 * @returns {string} - Base64 encoded SVG
 */
export function getPlaceholderSVG() {
  return btoa(`
    <svg width="200" height="150" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#f8f9fa"/>
        <text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="#6c757d" font-family="Arial" font-size="14">
            Image Not Available
        </text>
    </svg>
  `);
}

/**
 * Highlight search term in text
 * @param {string} text - Text to highlight
 * @param {string} searchTerm - Search term to highlight
 * @returns {string} - Text with highlighted search term
 */
export function highlightSearchTerm(text, searchTerm) {
  if (!searchTerm || !text) return text;

  const regex = new RegExp(`(${searchTerm})`, "gi");
  return text.replace(regex, "<mark>$1</mark>");
}
