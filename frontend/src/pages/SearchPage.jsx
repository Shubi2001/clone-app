import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ContentCard from '../components/ContentCard';
import VideoModal from '../components/VideoModal';
import { mockMovies } from '../mock';

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get('q') || '';
  const [results, setResults] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [myList, setMyList] = useState([]);

  useEffect(() => {
    // Load myList from localStorage
    const saved = localStorage.getItem('netflixMyList');
    if (saved) {
      setMyList(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    if (query) {
      // Search across all content
      const allContent = [
        ...mockMovies.trending,
        ...mockMovies.popular,
        ...mockMovies.topRated,
        ...mockMovies.action,
      ];
      
      // Remove duplicates and filter by query
      const unique = Array.from(new Map(allContent.map(item => [item.id, item])).values());
      const filtered = unique.filter(content =>
        content.title.toLowerCase().includes(query.toLowerCase()) ||
        content.overview.toLowerCase().includes(query.toLowerCase())
      );
      
      setResults(filtered);
    } else {
      setResults([]);
    }
  }, [query]);

  const isInMyList = (id) => myList.some(item => item.id === id);

  const toggleMyList = (content) => {
    let updated;
    if (isInMyList(content.id)) {
      updated = myList.filter(item => item.id !== content.id);
    } else {
      updated = [...myList, content];
    }
    setMyList(updated);
    localStorage.setItem('netflixMyList', JSON.stringify(updated));
  };

  const handlePlay = (content) => {
    setSelectedVideo(content);
  };

  return (
    <div className="min-h-screen bg-[#141414]">
      <Navbar />
      
      <div className="pt-24 px-12">
        <h1 className="text-white text-2xl md:text-4xl font-semibold mb-8">
          {results.length > 0
            ? `Search Results for "${query}"`
            : query
            ? `No results found for "${query}"`
            : 'Search for movies and TV shows'}
        </h1>

        {results.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 pb-20">
            {results.map((content) => (
              <ContentCard
                key={content.id}
                content={content}
                onPlay={handlePlay}
                onToggleMyList={toggleMyList}
                isInMyList={isInMyList(content.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Video Modal */}
      {selectedVideo && (
        <VideoModal
          content={selectedVideo}
          onClose={() => setSelectedVideo(null)}
          onToggleMyList={toggleMyList}
          isInMyList={isInMyList(selectedVideo.id)}
        />
      )}
    </div>
  );
};

export default SearchPage;
