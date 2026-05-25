import React, { useState } from 'react';
import './App.css';

import PlayList from '../PlayList/PlayList';
import SearchBar from '../SearchBar/SearchBar';
import SearchResults from '../SearchResults/SearchResults';
import Spotify from '../../Utils/Spotify';

const App = () => {
    const [searchResults, setSearchResults] = useState([]);
    const [playListName, setPlayListName] = useState("New Playlist");
    const [playListTracks, setPlayListTracks] = useState([]);

    const search = (term) => {
        Spotify.search(term).then(setSearchResults);
    };

    const addTrack = (track) => {
        if(playListTracks.some((savedTrack) => savedTrack.id === track.id)) {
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
        Spotify.savePlaylist(playListName, trackUris).then(() => {
            setPlayListName("New PlayList");
            setPlayListTracks([]);
        });
    };

    return (
        <div className="App-container">
            <h1>Ja
                <span className="highlight">mmm</span>
                ing
            </h1>
            <div className="App">
                <SearchBar onSearch={search} />
                <div className="App-playlist">
                    <SearchResults 
                        searchResults={searchResults} 
                        onAdd={addTrack} 
                    />
                    <PlayList
                        playlistName = {playListName}
                        playlistTracks = {playListTracks}
                        onNameChange = {updatePlaylistName}
                        onRemove = {removeTrack}
                        onSave = {savePlaylist} 
                    />
                </div>
            </div>
        </div>
    );

};

export default App;