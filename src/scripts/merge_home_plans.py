#!/usr/bin/env python3
"""
Script to merge home_plans_C-01.json and home_plans_C-02.json
Eliminates duplicate projects based on project ID
"""

import json
import os
import shutil
from pathlib import Path

def load_json_file(filepath):
    """Load JSON file with error handling"""
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        print(f"Error: File {filepath} not found")
        return None
    except json.JSONDecodeError as e:
        print(f"Error parsing JSON file {filepath}: {e}")
        return None

def merge_projects(c01_data, c02_data):
    """Merge projects from both files, eliminating duplicates based on ID"""
    if not c01_data or not c02_data:
        return None
    
    # Create dictionary to store unique projects by ID
    unique_projects = {}
    
    # Process C-01 projects
    c01_count = 0
    for project in c01_data.get('projects', []):
        project_id = project.get('id')
        if project_id is not None:
            unique_projects[project_id] = project
            c01_count += 1
    
    # Process C-02 projects, only add if not already present
    c02_count = 0
    duplicates_found = 0
    for project in c02_data.get('projects', []):
        project_id = project.get('id')
        if project_id is not None:
            if project_id in unique_projects:
                duplicates_found += 1
                # Compare projects to ensure they're actually duplicates
                existing = unique_projects[project_id]
                if existing != project:
                    print(f"Warning: Project ID {project_id} exists but has different data")
            else:
                unique_projects[project_id] = project
                c02_count += 1
    
    print(f"C-01 projects: {c01_count}")
    print(f"C-02 unique projects: {c02_count}")
    print(f"Duplicates removed: {duplicates_found}")
    print(f"Total unique projects: {len(unique_projects)}")
    
    return list(unique_projects.values())

def create_merged_data(merged_projects):
    """Create merged data structure with updated metadata"""
    merged_data = {
        "url": "https://fpg.roomsketcher.com/3.00/fpg-interface-cache/?s=list_projects&order=size&direction=asc&page=1&limit=20000&l=en&category_id=1,2",
        "message": "Listed (Merged C-01 & C-02)",
        "page": 1,
        "limit": 20000,
        "count": len(merged_projects),
        "projects": merged_projects
    }
    return merged_data

def merge_image_folders():
    """Merge image folders, eliminating duplicates"""
    base_path = Path("public/images")
    c01_folder = base_path / "home_plans_C-01"
    c02_folder = base_path / "home_plans_C-02"
    merged_folder = base_path / "home_plans_C-01_C-02_merged"
    
    # Create merged folder
    merged_folder.mkdir(parents=True, exist_ok=True)
    
    # Track copied files to avoid duplicates
    copied_files = set()
    
    # Copy from C-01
    if c01_folder.exists():
        for file_path in c01_folder.glob("*.jpg"):
            if file_path.name not in copied_files:
                shutil.copy2(file_path, merged_folder / file_path.name)
                copied_files.add(file_path.name)
    
    # Copy from C-02 (only if not already copied)
    if c02_folder.exists():
        for file_path in c02_folder.glob("*.jpg"):
            if file_path.name not in copied_files:
                shutil.copy2(file_path, merged_folder / file_path.name)
                copied_files.add(file_path.name)
            else:
                print(f"Duplicate image found and skipped: {file_path.name}")
    
    print(f"Merged {len(copied_files)} unique images to {merged_folder}")
    return len(copied_files)

def main():
    """Main execution function"""
    print("Starting home plans merge process...")
    
    # Set up paths
    base_path = Path("data/json")
    c01_file = base_path / "home_plans_C-01.json"
    c02_file = base_path / "home_plans_C-02.json"
    merged_file = base_path / "home_plans_C-01_C-02_merged.json"
    
    # Load source files
    print("Loading source files...")
    c01_data = load_json_file(c01_file)
    c02_data = load_json_file(c02_file)
    
    if not c01_data or not c02_data:
        print("Failed to load source files. Exiting.")
        return
    
    # Merge projects
    print("Merging projects...")
    merged_projects = merge_projects(c01_data, c02_data)
    
    if not merged_projects:
        print("Failed to merge projects. Exiting.")
        return
    
    # Create merged data structure
    merged_data = create_merged_data(merged_projects)
    
    # Save merged JSON
    print(f"Saving merged data to {merged_file}...")
    with open(merged_file, 'w', encoding='utf-8') as f:
        json.dump(merged_data, f, indent=2, ensure_ascii=False)
    
    print(f"Successfully saved {len(merged_projects)} unique projects to merged file")
    
    # Merge image folders
    print("Merging image folders...")
    image_count = merge_image_folders()
    
    print("Merge process completed successfully!")
    print(f"Total unique projects: {len(merged_projects)}")
    print(f"Total unique images: {image_count}")

if __name__ == "__main__":
    main()
