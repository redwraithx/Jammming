import React, { useState } from 'react';
import './SearchBar.css';

const SearchBar = ({onSearch}) => {
    const [term, setTerm] = useState("");

    const handleTermChange = (event) => {
        setTerm(event.target.value);
    };

    const handleSearch = () => {
        onSearch(term);
    };

    return (
        <div className="SearchBar">
            <input 
                placeholder="Enter A Song, Album, or Artist" 
                value={term} 
                onChange={handleTermChange}
             />
            <button className="SearchButton" onClick={handleSearch} >SEARCH</button>
        </div>
    );

};

export default SearchBar;