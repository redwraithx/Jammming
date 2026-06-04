# Jammming

Jamming is a modern, single-page web application built with **React.js** and **Vita** that leverages the **Spotify Web API**. It gives music enthusiasts a sleek interface to search the Spotify catalog, curate custom track selections, rename the playlists, and save their custom creations directly back to their personal Spotify accounts.

---

## Core Features

The application incorporates full CRUD-like frontend interactions paired directly with authorized Spotify system endpoints:

* **OAuth2 Authentication (PKCE Flow):** Secure login and logout integrations utilizing Spotify's modern, serverless *Proof Key for Code Exchange* standard to safeguard data in the browser.
* **Music Catalog Search:** Queries Spotify's music database by track or song name to display relevant results instantaneously.
* **Custom Playlist Builder:**
    * **Add Tracks:** Instantly migrate songs from search results over to a custom playlist.
    * **Remove Tracks:** Filter out accidental additions effortlessly.
    * **Dynamic Renaming:** Edit the playholder name to give your mixtape a personalized title.
* **Spotify Syncing:** Export your finished list directly to your Spotify profile with a single click.

---

## Architecture & Tech Stack

* **Frontend Library:** React.js (Functional Components & Hooks)
* **Build Tool / Environment:** Vite (Hot Module Replacement, fast asset compilation)
* **Styling:** Custom CSS3
* **API Protocol:** Fetch API (Using asynchronous JavaScript `async/await` structures)

### Application Component Structure
The UI logic isolates concerns across a modular component

`hierarchy:`
```src/
|
|-> Components/
|   |-> SearchBar/      # Captures user input queries
|   |-> SearchResults/  # Displays returned track collections
|   |-> PlayList/       # Manages title naming and saving triggers
|   |-> TrackList/      # Generic list container for rendering songs
|-> Utils/
|    |-> Spotify.js     # Dedicated API service layer and auth engine
|-> main.jsx
```

## Setup & Installation

### To run this project locally, ensure you have Node.js installed, then follow these steps:

* **1. Clone the Reposity:**
    `Using Bash`
    ```git clone [REPO-URL-HERE](REPO-URL-HERE) cd jammming```

* **2. Install Project Dependencies:**
    `Using Bash`
    ```npm install```

* **3. Configure your Spotify Credentials:**
    ### A. Go to the Spotify Developer Dashboard and log in.
    ### B. Click Create Web API Application and obtain your unique Client ID.
    ### C. In the application settings on the dashboard, explicitly add this exact URL under Redirect URIs:
        ```localURL: [http://127.0.0.1:5173/](http://127.0.0.1:5173/)```
    ### D. Open your local project directory, copy the root/.env.example and rename it to .env. now open: root/.env/ and input your token in the CLIENT_ID and your Redirect URI values so that it matches what you have on Spotify's Dashboard:
        `example:`
            ```const CLIENT_ID = '7589b398a83f99b9c9086567878a9ba98ca';
            const REDIRECT_URI = 'http://127.0.0.1:5173/'
        ```

* **4. Boot the local Development Server:**
    `Using Bash`
    ```npm run dev```

    ### Open your browser and navigate to the redirect uri your using such as: http://127.0.0.1:5173/ to begin syncing playlists!

## How it Works Under the Hood
### Technical Note on Authorization:
Because this application runs stricly on the client side without a dedicated backend database server, it uses the Authorization Code Flow with PKCE.

When a user clicks Login, the app generates a unique cryptographic code challenge locally, securely caches the verifier string inside localStorage, and forwards the user to Spotify.

Upon a successful login handshake, Spotify returns a security code via the URL parameters.

The app immediately consumes that string on initialization, wipes the address bar clean via window.histroy, and trades it behind the scenes for an authenticated session token.

## Contributing:
Feel free to fork this project, open feature branches, and submit Pull Requests. For major architectural changes, please open an issue first to discuss what you would like to change.