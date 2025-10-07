import requests
import os
from typing import List, Dict, Optional
import logging

logger = logging.getLogger(__name__)

class TMDBService:
    BASE_URL = "https://api.themoviedb.org/3"
    IMAGE_BASE_URL = "https://image.tmdb.org/t/p"
    
    # Rotate between API keys
    API_KEYS = [
        "c8dea14dc917687ac631a52620e4f7ad",
        "3cb41ecea3bf606c56552db3d17adefd"
    ]
    
    def __init__(self):
        self.current_key_index = 0
    
    def _get_api_key(self) -> str:
        """Get current API key and rotate if needed"""
        return self.API_KEYS[self.current_key_index]
    
    def _rotate_key(self):
        """Rotate to next API key"""
        self.current_key_index = (self.current_key_index + 1) % len(self.API_KEYS)
        logger.info(f"Rotated to API key index {self.current_key_index}")
    
    def _make_request(self, endpoint: str, params: dict = None) -> dict:
        """Make request to TMDB API with key rotation"""
        if params is None:
            params = {}
        
        params['api_key'] = self._get_api_key()
        
        try:
            response = requests.get(f"{self.BASE_URL}{endpoint}", params=params, timeout=10)
            
            if response.status_code == 429:  # Rate limit
                logger.warning("Rate limit hit, rotating API key")
                self._rotate_key()
                params['api_key'] = self._get_api_key()
                response = requests.get(f"{self.BASE_URL}{endpoint}", params=params, timeout=10)
            
            response.raise_for_status()
            return response.json()
        except Exception as e:
            logger.error(f"TMDB API request failed: {str(e)}")
            return {"results": []}
    
    def _get_trailer(self, media_type: str, media_id: int) -> Optional[str]:
        """Get YouTube trailer key for content"""
        try:
            data = self._make_request(f"/{media_type}/{media_id}/videos")
            videos = data.get('results', [])
            
            # Find trailer or teaser
            for video in videos:
                if video.get('site') == 'YouTube' and video.get('type') in ['Trailer', 'Teaser']:
                    return video.get('key')
            
            return None
        except Exception as e:
            logger.error(f"Failed to fetch trailer: {str(e)}")
            return None
    
    def _transform_content(self, item: dict, media_type: str) -> dict:
        """Transform TMDB data to our schema"""
        title = item.get('title') or item.get('name', '')
        year = (item.get('release_date') or item.get('first_air_date', ''))[:4]
        
        # Get trailer
        trailer = self._get_trailer(media_type, item['id'])
        
        return {
            'id': item['id'],
            'title': title,
            'backdrop': f"{self.IMAGE_BASE_URL}/original{item.get('backdrop_path', '')}" if item.get('backdrop_path') else '',
            'poster': f"{self.IMAGE_BASE_URL}/w500{item.get('poster_path', '')}" if item.get('poster_path') else '',
            'overview': item.get('overview', ''),
            'rating': item.get('vote_average', 0),
            'year': year or 'N/A',
            'type': 'series' if media_type == 'tv' else 'movie',
            'trailer': trailer
        }
    
    def get_trending(self) -> List[dict]:
        """Get trending content"""
        data = self._make_request('/trending/all/week')
        results = data.get('results', [])[:15]
        
        transformed = []
        for item in results:
            media_type = item.get('media_type', 'movie')
            if media_type in ['movie', 'tv']:
                transformed.append(self._transform_content(item, media_type))
        
        return transformed
    
    def get_popular_movies(self) -> List[dict]:
        """Get popular movies"""
        data = self._make_request('/movie/popular')
        results = data.get('results', [])[:15]
        return [self._transform_content(item, 'movie') for item in results]
    
    def get_popular_series(self) -> List[dict]:
        """Get popular TV series"""
        data = self._make_request('/tv/popular')
        results = data.get('results', [])[:15]
        return [self._transform_content(item, 'tv') for item in results]
    
    def get_top_rated(self) -> List[dict]:
        """Get top rated content (mix of movies and series)"""
        movies_data = self._make_request('/movie/top_rated')
        movies = movies_data.get('results', [])[:10]
        
        series_data = self._make_request('/tv/top_rated')
        series = series_data.get('results', [])[:5]
        
        transformed = []
        for item in movies:
            transformed.append(self._transform_content(item, 'movie'))
        for item in series:
            transformed.append(self._transform_content(item, 'tv'))
        
        return transformed
    
    def get_action_movies(self) -> List[dict]:
        """Get action movies (genre id 28)"""
        data = self._make_request('/discover/movie', {'with_genres': '28', 'sort_by': 'popularity.desc'})
        results = data.get('results', [])[:15]
        return [self._transform_content(item, 'movie') for item in results]
    
    def search(self, query: str) -> List[dict]:
        """Search movies and series"""
        data = self._make_request('/search/multi', {'query': query})
        results = data.get('results', [])
        
        transformed = []
        for item in results:
            media_type = item.get('media_type', 'movie')
            if media_type in ['movie', 'tv']:
                transformed.append(self._transform_content(item, media_type))
        
        return transformed
    
    def get_featured(self) -> Optional[dict]:
        """Get featured content for hero banner"""
        trending = self.get_trending()
        return trending[0] if trending else None

# Singleton instance
tmdb_service = TMDBService()
