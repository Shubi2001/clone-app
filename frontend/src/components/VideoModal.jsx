import React, { useEffect } from 'react';
import { X, Play, Plus, ThumbsUp, VolumeX, Check } from 'lucide-react';
import { Button } from './ui/button';

const VideoModal = ({ content, onClose, onToggleMyList, isInMyList }) => {
  useEffect(() => {
    // Prevent body scroll when modal is open
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 overflow-y-auto"
      onClick={handleBackdropClick}
    >
      <div className="relative w-full max-w-4xl bg-[#181818] rounded-lg shadow-2xl overflow-hidden my-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-50 w-10 h-10 rounded-full bg-[#181818] hover:bg-[#282828] flex items-center justify-center transition-colors"
        >
          <X className="w-6 h-6 text-white" />
        </button>

        {/* Video Player */}
        <div className="relative aspect-video bg-black">
          {content.trailer ? (
            <iframe
              src={`https://www.youtube.com/embed/${content.trailer}?autoplay=1&mute=1&controls=1`}
              title={content.title}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <img
                src={content.backdrop}
                alt={content.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-transparent to-transparent" />
            </div>
          )}

          {/* Title Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-[#181818] to-transparent">
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">
              {content.title}
            </h2>
            <div className="flex items-center gap-3">
              <Button
                className="bg-white text-black hover:bg-white/90 px-6 py-2 rounded flex items-center gap-2 transition-colors"
              >
                <Play className="w-5 h-5 fill-black" />
                Play
              </Button>
              <button
                onClick={() => onToggleMyList(content)}
                className="w-10 h-10 rounded-full border-2 border-gray-400 hover:border-white bg-transparent hover:bg-white/10 flex items-center justify-center transition-all"
              >
                {isInMyList ? (
                  <Check className="w-5 h-5 text-white" />
                ) : (
                  <Plus className="w-5 h-5 text-white" />
                )}
              </button>
              <button className="w-10 h-10 rounded-full border-2 border-gray-400 hover:border-white bg-transparent hover:bg-white/10 flex items-center justify-center transition-all">
                <ThumbsUp className="w-5 h-5 text-white" />
              </button>
              <button className="w-10 h-10 rounded-full border-2 border-gray-400 hover:border-white bg-transparent hover:bg-white/10 flex items-center justify-center transition-all ml-auto">
                <VolumeX className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>
        </div>

        {/* Content Details */}
        <div className="p-8 space-y-6">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-4">
              <div className="flex items-center gap-4 text-sm">
                <span className="text-green-500 font-semibold text-lg">
                  {Math.round(content.rating * 10)}% Match
                </span>
                <span className="text-white">{content.year}</span>
                <span className="border border-gray-400 px-2 py-0.5 text-xs text-gray-300">
                  {content.type === 'series' ? 'TV Series' : 'Movie'}
                </span>
                <span className="border border-gray-400 px-2 py-0.5 text-xs text-gray-300">
                  HD
                </span>
              </div>
              <p className="text-white text-base leading-relaxed">{content.overview}</p>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <span className="text-gray-400">Cast: </span>
                <span className="text-gray-300">Various</span>
              </div>
              <div>
                <span className="text-gray-400">Genres: </span>
                <span className="text-gray-300">
                  {content.type === 'series' ? 'Drama, Thriller' : 'Action, Adventure'}
                </span>
              </div>
              <div>
                <span className="text-gray-400">This {content.type} is: </span>
                <span className="text-gray-300">Exciting, Suspenseful</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoModal;
