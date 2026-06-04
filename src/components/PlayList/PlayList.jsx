import './PlayList.css';

import TrackList from '../TrackList/TrackList';

const PlayList = ({playlistName, playlistTracks, onNameChange, onRemove, onSave}) => {

    const handleNameChange = (event) => {
        onNameChange(event.target.value);
    };

    return (
        <div className="Playlist">
            <input className="Playlist-name" onChange={handleNameChange} value={playlistName} />
            <TrackList
                tracks={playlistTracks}
                isRemoval={true}
                onRemove={onRemove}
             />
             <button className="Playlist-save" onClick={onSave}>SAVE TO SPOTIFY</button>

        </div>
    );
};  

export default PlayList;