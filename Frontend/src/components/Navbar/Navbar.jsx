import React from 'react';
import './Navbar.css';


function Navbar() {
    return(
        <>
        <header className='header'>
            <a href="/" className='logo'>ExploreLA</a>
            <div className="search-container">
                <span className="search-icon">🔍</span>
                <input
                    type="text"
                    placeholder="Search places in LA..."
                    className="search-bar"
                />
            </div>
        </header>

        </>
    )
}

export default Navbar;