import React, { useState, useEffect } from 'react';
import './App.css';

import PlayList from '../PlayList/PlayList';
import SearchBar from '../SearchBar/SearchBar';
import SearchResults from '../SearchResults/SearchResults';

// Import our modern PKCE auth utilities and data handlers
import { 
    redirectToSpotifyLogin, 
    fetchAccessTokenWithCode, 
    searchSpotify, 
    savePlaylistCall 
} from '../../Utils/Spotify';

const App = () => {
    const [token, setToken] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [playListName, setPlayListName] = useState("New Playlist");
    const [playListTracks, setPlayListTracks] = useState([]);

useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');

    if (code) {
        window.history.pushState({}, document.title, "/");

        fetchAccessTokenWithCode(code).then((_token) => {
            if (_token) {
                setToken(_token);
                localStorage.setItem('spotify_token', _token);
            } 
            else {
                logout();
            }
        });
    } 
    else {
        const savedToken = localStorage.getItem('spotify_token');
        if (savedToken) {
            setToken(savedToken);
        }
    }
}, []);

    const logout = () => {
        setToken('');
        localStorage.removeItem('spotify_token');
        localStorage.removeItem('spotify_code_verifier');
        setSearchResults([]);
        setPlayListTracks([]);
        setPlayListName("New Playlist");
    };

    const search = (term) => {
        if (!token) {
            alert("Please connect to your Spotify account first.");
            return;
        }
        searchSpotify(term, token).then(setSearchResults);
    };

    const addTrack = (track) => {
        if (playListTracks.some((savedTrack) => savedTrack.id === track.id)) {
            return;
        }
        setPlayListTracks([...playListTracks, track]);
    };

    const removeTrack = (track) => {
        setPlayListTracks((prevTracks) => prevTracks.filter((currentTrack) => currentTrack.id !== track.id));
    };

    const updatePlaylistName = (name) => {
        setPlayListName(name);
    };

    const savePlaylist = () => {
        const trackUris = playListTracks.map((track) => track.uri);
        
        savePlaylistCall(playListName, trackUris, token).then(() => {
            setPlayListName("New Playlist");
            setPlayListTracks([]);
        });
    };

    return (
        <div className="App-container">
            <header className="App-header">
                <h1>Ja<span className="highlight">mmm</span>ing</h1>
                {token && (
                    <button className="logout-btn" onClick={logout}>
                        Disconnect Spotify
                    </button>
                )}
            </header>
            
            <div className="App">
                {/* Unauthorized View - Renders login button if missing active credentials */}
                {!token ? (
                    <div className="login-container">
                        <p>Connect your Spotify account to start building and saving custom playlists.</p>
                        <button className="login-btn" onClick={redirectToSpotifyLogin}>
                            Login with Spotify
                        </button>
                    </div>
                ) : (
                    /* Authorized View - Renders full application context once authenticated */
                    <>
                        <SearchBar onSearch={search} />
                        <div className="App-playlist">
                            <SearchResults 
                                searchResults={searchResults} 
                                onAdd={addTrack} 
                            />
                            <PlayList
                                playlistName={playListName}
                                playlistTracks={playListTracks}
                                onNameChange={updatePlaylistName}
                                onRemove={removeTrack}
                                onSave={savePlaylist} 
                            />
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default App;