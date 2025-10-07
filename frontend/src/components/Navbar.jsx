import React, { useState, useEffect } from 'react';
import { Search, Bell, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <nav
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        isScrolled ? 'bg-[#141414]' : 'bg-gradient-to-b from-black/80 to-transparent'
      }`}
    >
      <div className="flex items-center justify-between px-12 py-4">
        {/* Left Side */}
        <div className="flex items-center gap-8">
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg"
            alt="Netflix"
            className="h-8 cursor-pointer"
            onClick={() => navigate('/')}
          />
          <div className="hidden md:flex items-center gap-5 text-sm">
            <a href="/" className="text-white hover:text-gray-300 transition-colors cursor-pointer">
              Home
            </a>
            <a href="/" className="text-gray-300 hover:text-white transition-colors cursor-pointer">
              TV Shows
            </a>
            <a href="/" className="text-gray-300 hover:text-white transition-colors cursor-pointer">
              Movies
            </a>
            <a href="/" className="text-gray-300 hover:text-white transition-colors cursor-pointer">
              New & Popular
            </a>
            <a href="/" className="text-gray-300 hover:text-white transition-colors cursor-pointer">
              My List
            </a>
          </div>
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-6">
          {/* Search */}
          <form onSubmit={handleSearch} className="relative">
            <div
              className={`flex items-center transition-all duration-300 ${
                showSearch ? 'w-64 border border-white bg-black/70' : 'w-auto'
              }`}
            >
              <Search
                className="w-5 h-5 text-white cursor-pointer ml-2"
                onClick={() => setShowSearch(!showSearch)}
              />
              {showSearch && (
                <input
                  type="text"
                  placeholder="Titles, people, genres"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent text-white px-3 py-2 outline-none w-full text-sm"
                  autoFocus
                  onBlur={() => {
                    if (!searchQuery) setShowSearch(false);
                  }}
                />
              )}
            </div>
          </form>

          <Bell className="w-5 h-5 text-white cursor-pointer hover:text-gray-300 transition-colors" />
          
          {/* Profile */}
          <div className="flex items-center gap-2 cursor-pointer group">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/0/0b/Netflix-avatar.png"
              alt="Profile"
              className="w-8 h-8 rounded"
            />
            <ChevronDown className="w-4 h-4 text-white group-hover:rotate-180 transition-transform" />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
