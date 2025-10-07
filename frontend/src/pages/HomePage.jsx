import React, { useState, useEffect } from 'react';
import { Play, Info, Plus, Check } from 'lucide-react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import ContentRow from '../components/ContentRow';
import VideoModal from '../components/VideoModal';
import { Button } from '../components/ui/button';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;
const USER_ID = 'demo-user'; // Hardcoded for MVP

const HomePage = () => {
  const [featuredContent, setFeaturedContent] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [myList, setMyList] = useState([]);
  const [trending, setTrending] = useState([]);
  const [popular, setPopular] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [action, setAction] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllContent();
    fetchMyList();
  }, []);

  const fetchAllContent = async () => {
    try {
      setLoading(true);
      
      const [featuredRes, trendingRes, popularRes, topRatedRes, actionRes] = await Promise.all([
        axios.get(`${API}/content/featured`),
        axios.get(`${API}/content/trending`),
        axios.get(`${API}/content/popular`),
        axios.get(`${API}/content/top-rated`),
        axios.get(`${API}/content/action`),
      ]);

      setFeaturedContent(featuredRes.data);
      setTrending(trendingRes.data.results);
      setPopular(popularRes.data.results);
      setTopRated(topRatedRes.data.results);
      setAction(actionRes.data.results);
    } catch (error) {
      console.error('Failed to fetch content:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyList = async () => {
    try {
      const response = await axios.get(`${API}/watchlist?userId=${USER_ID}`);
      setMyList(response.data.results);
      // Also update localStorage for offline access
      localStorage.setItem('netflixMyList', JSON.stringify(response.data.results));
    } catch (error) {
      console.error('Failed to fetch watchlist:', error);
      // Fallback to localStorage
      const saved = localStorage.getItem('netflixMyList');
      if (saved) {
        setMyList(JSON.parse(saved));
      }
    }
  };

  const isInMyList = (id) => myList.some(item => item.id === id);

  const toggleMyList = async (content) => {
    try {
      if (isInMyList(content.id)) {
        // Remove from watchlist
        await axios.post(`${API}/watchlist/remove`, {
          userId: USER_ID,
          contentId: content.id
        });
        const updated = myList.filter(item => item.id !== content.id);
        setMyList(updated);
        localStorage.setItem('netflixMyList', JSON.stringify(updated));
      } else {
        // Add to watchlist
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
      // Fallback to localStorage only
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

  if (loading) {
    return (
      <div className="min-h-screen bg-[#141414] flex items-center justify-center">
        <div className="text-white text-2xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#141414]">
      <Navbar />
      
      {/* Hero Banner */}
      {featuredContent && (
        <div className="relative h-[80vh] mb-8">
          <div className="absolute inset-0">
            <img
              src={featuredContent.backdrop}
              alt={featuredContent.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/50 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#141414] via-transparent to-transparent" />
          </div>
          
          <div className="relative z-10 h-full flex items-center px-12 max-w-2xl">
            <div className="space-y-4">
              <h1 className="text-5xl md:text-7xl font-bold text-white drop-shadow-2xl">
                {featuredContent.title}
              </h1>
              <p className="text-lg text-white drop-shadow-lg line-clamp-3">
                {featuredContent.overview}
              </p>
              <div className="flex items-center gap-3">
                <Button
                  onClick={() => handlePlay(featuredContent)}
                  className="bg-white text-black hover:bg-white/90 px-8 py-6 text-lg font-semibold rounded flex items-center gap-2 transition-all"
                >
                  <Play className="w-6 h-6 fill-black" />
                  Play
                </Button>
                <Button
                  onClick={() => setSelectedVideo(featuredContent)}
                  className="bg-gray-500/70 text-white hover:bg-gray-500/50 px-8 py-6 text-lg font-semibold rounded flex items-center gap-2 transition-all"
                >
                  <Info className="w-6 h-6" />
                  More Info
                </Button>
                <Button
                  onClick={() => toggleMyList(featuredContent)}
                  className="bg-transparent border-2 border-gray-400 text-white hover:border-white px-4 py-6 rounded-full transition-all"
                >
                  {isInMyList(featuredContent.id) ? (
                    <Check className="w-6 h-6" />
                  ) : (
                    <Plus className="w-6 h-6" />
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Content Rows */}
      <div className="space-y-8 px-12 pb-20">
        {trending.length > 0 && (
          <ContentRow
            title="Trending Now"
            contents={trending}
            onPlay={handlePlay}
            onToggleMyList={toggleMyList}
            isInMyList={isInMyList}
          />
        )}
        {popular.length > 0 && (
          <ContentRow
            title="Popular on Netflix"
            contents={popular}
            onPlay={handlePlay}
            onToggleMyList={toggleMyList}
            isInMyList={isInMyList}
          />
        )}
        {topRated.length > 0 && (
          <ContentRow
            title="Top Rated"
            contents={topRated}
            onPlay={handlePlay}
            onToggleMyList={toggleMyList}
            isInMyList={isInMyList}
          />
        )}
        {action.length > 0 && (
          <ContentRow
            title="Action Movies"
            contents={action}
            onPlay={handlePlay}
            onToggleMyList={toggleMyList}
            isInMyList={isInMyList}
          />
        )}
        {myList.length > 0 && (
          <ContentRow
            title="My List"
            contents={myList}
            onPlay={handlePlay}
            onToggleMyList={toggleMyList}
            isInMyList={isInMyList}
          />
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

export default HomePage;
