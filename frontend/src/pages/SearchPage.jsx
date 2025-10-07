import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import ContentCard from '../components/ContentCard';
import VideoModal from '../components/VideoModal';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;
const USER_ID = 'demo-user'; // Hardcoded for MVP

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get('q') || '';
  const [results, setResults] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [myList, setMyList] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchMyList();
  }, []);

  useEffect(() => {
    if (query) {
      searchContent(query);
    } else {
      setResults([]);
    }
  }, [query]);

  const fetchMyList = async () => {
    try {
      const response = await axios.get(`${API}/watchlist?userId=${USER_ID}`);
      setMyList(response.data.results);
      localStorage.setItem('netflixMyList', JSON.stringify(response.data.results));
    } catch (error) {
      console.error('Failed to fetch watchlist:', error);
      const saved = localStorage.getItem('netflixMyList');
      if (saved) {
        setMyList(JSON.parse(saved));
      }
    }
  };

  const searchContent = async (searchQuery) => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/content/search?query=${encodeURIComponent(searchQuery)}`);
      setResults(response.data.results);
    } catch (error) {
      console.error('Failed to search:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const isInMyList = (id) => myList.some(item => item.id === id);

  const toggleMyList = async (content) => {
    try {
      if (isInMyList(content.id)) {
        await axios.post(`${API}/watchlist/remove`, {
          userId: USER_ID,
          contentId: content.id
        });
        const updated = myList.filter(item => item.id !== content.id);
        setMyList(updated);
        localStorage.setItem('netflixMyList', JSON.stringify(updated));
      } else {
        await axios.post(`${API}/watchlist/add`, {
          userId: USER_ID,
          content: content
        });
        const updated = [...myList, content];
        setMyList(updated);
        localStorage.setItem('netflixMyList', JSON.stringify(updated));
      }
    } catch (error) {
      console.error('Failed to update watchlist:', error);
      let updated;
      if (isInMyList(content.id)) {
        updated = myList.filter(item => item.id !== content.id);
      } else {
        updated = [...myList, content];
      }
      setMyList(updated);
      localStorage.setItem('netflixMyList', JSON.stringify(updated));
    }
  };

  const handlePlay = (content) => {
    setSelectedVideo(content);
  };

  return (
    <div className="min-h-screen bg-[#141414]">
      <Navbar />
      
      <div className="pt-24 px-12">
        {loading ? (
          <div className="text-white text-2xl">Searching...</div>
        ) : (
          <>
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
          </>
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
