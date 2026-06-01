<p align="center">
  <img src="./logo.png" alt="PokeFav Logo" width="150" />
</p>

<h1 align="center">PokeFav Client</h1>

<p align="center">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Framer_Motion-0055FF?style=for-the-badge&logo=framer&logoColor=white" alt="Framer Motion" />
</p>

## About The Project

PokeFav Client is the frontend application for the PokeFav ecosystem. It provides an immersive, highly responsive, and interactive user interface for trainers to search the regional PokeDex, manage their favorite catches, and build custom teams. Built with a modern glassmorphism design philosophy, the application guarantees a premium user experience across all devices.

## Key Features

* **Advanced Search and Filtering:** Search through the GraphQL-powered PokeDex using strict or flexible typing and generation filters.
* **Team Builder:** Assemble custom teams of up to 6 members.
* **Favorites Collection:** Pin, organize, and inspect detailed statistics of your favorite entries.
* **Secure Authentication:** Seamless login, registration, and secure password recovery flows utilizing HTTP-Only cookies.
* **Immersive UI/UX:** Smooth animations powered by Framer Motion, glassmorphism aesthetics, and a dynamic layout that fully adapts to any screen size without visual clutter.

## Prerequisites

Before running the application, ensure you have the following installed:
* Node.js (v16.x or higher recommended)
* npm or yarn package manager
* The PokeFav Backend server running locally or remotely

## Installation

1. Clone the repository.
2. Navigate to the client directory.
3. Install the dependencies:
   ```bash
   npm install
   ```
4. Create a `.env` file in the root directory if environment variables are required (e.g., pointing to the API URL).
5. Start the development server:
   ```bash
   npm run dev
   ```

## Usage

Once the development server is running, navigate to the provided localhost port (typically `http://localhost:5173`). 

* **Landing Page:** Introduces the application.
* **Dashboard:** The central hub accessing Search and Favorites.
* **Authentication:** Access is restricted to authenticated users. If a session is active, public routes will automatically redirect to the Dashboard.

## Code Structure

* `src/components/`: Contains all React functional components.
* `src/assets/`: Houses static assets like images and global fonts.
* `src/api/`: Axios interceptors and functions abstracting API calls.
* `src/index.css`: Global styles including custom scrollbar behaviors and Tailwind directives.

