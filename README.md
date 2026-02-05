# Home Plans Gallery

A web application for browsing Roomsketcher home plans with 2D and 3D views, advanced filtering, and search capabilities.

## Project Structure

```
Roomsketcher_api_data/
├── src/
│   ├── frontend/           # Frontend application
│   │   ├── index.html     # Main HTML file
│   │   └── assets/
│   │       ├── css/       # Stylesheets
│   │       └── js/        # JavaScript files
│   ├── backend/           # Backend server
│   │   └── server.py     # Python HTTP server
│   └── scripts/          # Utility scripts
│       └── download_images_fast.py
├── data/
│   └── json/             # JSON data files
├── public/
│   └── images/           # Static image assets
└── docs/                # Documentation
```

## Features

- **Browse Categories**: View home plans by category (Home-01, Home-02, Bathroom, Gym, Office, etc.)
- **2D/3D Toggle**: Switch between 2D floor plans and 3D views
- **Advanced Filtering**: Filter by bedrooms, bathrooms, size range, and collection
- **Search**: Search by title, collection, or keywords
- **Responsive Design**: Works on desktop and mobile devices
- **Unit Conversion**: Toggle between metric (m²) and imperial (ft²) units

## Getting Started

### Prerequisites

- Python 3.7 or higher
- pip (Python package manager)

### Installation

1. Clone or download this repository
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

### Running the Application

1. Start the development server:
   ```bash
   python src/backend/server.py
   ```
   Or using npm scripts:
   ```bash
   npm start
   ```

2. Open your browser and navigate to:
   ```
   http://localhost:8000/src/frontend/
   ```

The server will automatically open the browser for you.

### Downloading Images

To download all images from the API data:

```bash
python src/scripts/download_images_fast.py
```

Or using npm scripts:
```bash
npm run download
```

## Usage

1. **Select a Category**: Choose from the sidebar categories
2. **Browse Plans**: View available home plans in the grid
3. **Filter Results**: Use the search and filter controls to narrow down options
4. **View Details**: Click on any plan to see detailed information
5. **Toggle Views**: Switch between 2D and 3D views using the toggle buttons

## Data Structure

The application uses JSON files in the `data/json/` directory containing home plan data with the following structure:

- `id`: Unique identifier
- `title`: Plan title
- `bed_count`: Number of bedrooms
- `full_bath_count`: Number of bathrooms
- `size_metric`: Size in square meters
- `collection_name`: Collection name
- `floor_plan_2d_url`: URL for 2D floor plan image
- `floor_plan_3d_url`: URL for 3D floor plan image

## Development

### Frontend

- **HTML**: Bootstrap 5 for responsive layout
- **CSS**: Custom styles with Bootstrap
- **JavaScript**: Vanilla JavaScript with ES6 features

### Backend

- **Server**: Python HTTP server with CORS support
- **Static Files**: Serves frontend assets and JSON data

### Scripts

- **Image Downloader**: Async Python script for bulk image downloads

## License

MIT License - see LICENSE file for details.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request
