# Netflix Clone - Backend Integration Contracts

## 1. Mock Data to Replace

**Current Mock Data (mock.js):**
- `mockMovies.trending` - Trending content
- `mockMovies.popular` - Popular content  
- `mockMovies.topRated` - Top rated content
- `mockMovies.action` - Action movies
- `getFeaturedContent()` - Featured hero banner content
- `myList` - Stored in localStorage

**Will be replaced with:**
- TMDB API real-time data
- MongoDB for user watchlist persistence

## 2. API Contracts

### Backend Endpoints

#### GET /api/content/trending
**Response:**
```json
{
  "results": [
    {
      "id": 123,
      "title": "Movie Title",
      "backdrop": "https://image.tmdb.org/t/p/original/...",
      "poster": "https://image.tmdb.org/t/p/w500/...",
      "overview": "Description...",
      "rating": 8.5,
      "year": 2023,
      "type": "movie|series",
      "trailer": "youtubeId"
    }
  ]
}
```

#### GET /api/content/popular
Same structure as trending

#### GET /api/content/top-rated
Same structure as trending

#### GET /api/content/action
Same structure as trending

#### GET /api/content/featured
Returns single featured content for hero banner

#### GET /api/content/search?query={searchQuery}
Search movies/series by title
Same response structure as trending

#### POST /api/watchlist/add
**Request:**
```json
{
  "userId": "user123",
  "content": { /* full content object */ }
}
```
**Response:**
```json
{
  "success": true,
  "message": "Added to watchlist"
}
```

#### POST /api/watchlist/remove
**Request:**
```json
{
  "userId": "user123",
  "contentId": 123
}
```

#### GET /api/watchlist?userId={userId}
Returns user's watchlist

## 3. Backend Implementation Plan

### TMDB API Integration
- Use provided API keys: `c8dea14dc917687ac631a52620e4f7ad`, `3cb41ecea3bf606c56552db3d17adefd`
- Fetch trending, popular, top-rated content
- Search functionality
- Get trailer YouTube IDs from TMDB videos endpoint
- Transform TMDB data to match our schema

### MongoDB Schema
```python
# Watchlist Model
{
  "userId": str,  # For now, use hardcoded userId
  "contentId": int,
  "content": {
    "id": int,
    "title": str,
    "backdrop": str,
    "poster": str,
    "overview": str,
    "rating": float,
    "year": int,
    "type": str,
    "trailer": str
  },
  "addedAt": datetime
}
```

### Backend Services
1. **tmdb_service.py** - TMDB API integration
2. **routes/content.py** - Content endpoints
3. **routes/watchlist.py** - Watchlist endpoints
4. **models/watchlist.py** - MongoDB model

## 4. Frontend Integration Changes

### Remove mock.js imports
Replace all instances in:
- `HomePage.jsx`
- `SearchPage.jsx`

### API calls to add
```javascript
// Replace mock data with API calls
const fetchTrending = async () => {
  const response = await axios.get(`${API}/content/trending`);
  return response.data.results;
};

const fetchPopular = async () => {
  const response = await axios.get(`${API}/content/popular`);
  return response.data.results;
};

// Similar for top-rated, action, search, watchlist
```

### Update components
- HomePage: Fetch data from APIs on mount
- SearchPage: Call search API
- Watchlist: Use backend instead of localStorage (keep localStorage as fallback)

## 5. Implementation Steps

1. Create TMDB service with API integration
2. Create backend routes for content and watchlist
3. Create MongoDB models
4. Test backend endpoints
5. Update frontend to use backend APIs
6. Remove mock.js dependency
7. Test full integration

## 6. Notes

- For MVP, we'll use a hardcoded userId (e.g., "demo-user")
- TMDB rate limits: Rotate API keys if needed
- Cache TMDB responses for better performance (optional for MVP)
- Keep localStorage as backup for watchlist
