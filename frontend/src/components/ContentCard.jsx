import React, { useState } from 'react';
import { Play, Plus, ThumbsUp, ChevronDown, Check } from 'lucide-react';

const ContentCard = ({ content, onPlay, onToggleMyList, isInMyList }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className="relative min-w-[200px] md:min-w-[300px] h-[170px] cursor-pointer transition-all duration-300 ease-in-out"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Thumbnail */}
      <div className="relative w-full h-full rounded overflow-hidden">
        <img
          src={content.poster}
          alt={content.title}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>

      {/* Hover Card */}
      {isHovered && (
        <div className="absolute top-0 left-0 w-full z-50 transform scale-125 transition-transform duration-300 origin-center shadow-2xl">
          <div className="bg-[#181818] rounded overflow-hidden">
            {/* Image */}
            <div className="relative w-full h-[170px]">
              <img
                src={content.backdrop}
                alt={content.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#181818] to-transparent" />
            </div>

            {/* Content Info */}
            <div className="p-4 space-y-3">
              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlay(content);
                  }}
                  className="w-8 h-8 rounded-full bg-white hover:bg-gray-200 flex items-center justify-center transition-colors"
                >
                  <Play className="w-4 h-4 text-black fill-black" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleMyList(content);
                  }}
                  className="w-8 h-8 rounded-full border-2 border-gray-400 hover:border-white bg-transparent hover:bg-white/10 flex items-center justify-center transition-all"
                >
                  {isInMyList ? (
                    <Check className="w-4 h-4 text-white" />
                  ) : (
                    <Plus className="w-4 h-4 text-white" />
                  )}
                </button>
                <button className="w-8 h-8 rounded-full border-2 border-gray-400 hover:border-white bg-transparent hover:bg-white/10 flex items-center justify-center transition-all">
                  <ThumbsUp className="w-4 h-4 text-white" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlay(content);
                  }}
                  className="w-8 h-8 rounded-full border-2 border-gray-400 hover:border-white bg-transparent hover:bg-white/10 flex items-center justify-center transition-all ml-auto"
                >
                  <ChevronDown className="w-4 h-4 text-white" />
                </button>
              </div>

              {/* Info */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-green-500 font-semibold">{Math.round(content.rating * 10)}% Match</span>
                  <span className="text-gray-400">{content.year}</span>
                  <span className="text-gray-400 uppercase">{content.type}</span>
                </div>
                <p className="text-white text-sm font-semibold line-clamp-1">{content.title}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContentCard;
