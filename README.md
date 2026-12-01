# Flowchart to Code Generator

A web-based application that allows users to create flowcharts and generate code from the flowchart logic.

## About the Project

The Flowchart to Code Generator is designed to simplify programming by converting visual flowchart logic into code. Users can create flowcharts using a visual interface and generate corresponding code.

The project provides an interactive canvas, custom flowchart nodes, and a code output section.

## Features

- Interactive flowchart canvas
- Visual flowchart node creation
- Custom flowchart nodes
- Node palette for building flowcharts
- Code generation interface
- Frontend and backend architecture

## Tech Stack

### Frontend
- React.js
- React Flow
- Vite
- JavaScript
- CSS

### Backend
- Node.js
- Express.js

## Project Structure

```text
Flowchart-to-code-generator/
│
├── backend/
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Canvas.jsx
│   │   │   ├── CodeOutput.jsx
│   │   │   ├── CustomNodes.jsx
│   │   │   └── Palette.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/adyasha11022006/Flowchart-to-code-generator.git
```

### 2. Navigate to the Project

```bash
cd Flowchart-to-code-generator
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

### 4. Start the Backend

```bash
npm start
```

If your backend does not have a `start` script, check `backend/package.json` and use the appropriate command.

### 5. Install Frontend Dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### 6. Start the Frontend

```bash
npm run dev
```

Open the local URL displayed in the terminal to access the application.

## Future Enhancements

- Support for additional programming languages
- Improved flowchart validation
- Enhanced code generation
- Export flowcharts as images
- Save and load flowcharts

## Author

Adyasha Parida

GitHub: https://github.com/adyasha11022006
