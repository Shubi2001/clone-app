from fastapi import APIRouter, HTTPException, Query
from typing import List, Dict
import logging
from services.tmdb_service import tmdb_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/content", tags=["content"])

@router.get("/trending")
async def get_trending() -> Dict:
    """Get trending content"""
    try:
        results = tmdb_service.get_trending()
        return {"results": results}
    except Exception as e:
        logger.error(f"Failed to fetch trending: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch trending content")

@router.get("/popular")
async def get_popular() -> Dict:
    """Get popular content (series)"""
    try:
        results = tmdb_service.get_popular_series()
        return {"results": results}
    except Exception as e:
        logger.error(f"Failed to fetch popular: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch popular content")

@router.get("/top-rated")
async def get_top_rated() -> Dict:
    """Get top rated content"""
    try:
        results = tmdb_service.get_top_rated()
        return {"results": results}
    except Exception as e:
        logger.error(f"Failed to fetch top rated: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch top rated content")

@router.get("/action")
async def get_action() -> Dict:
    """Get action movies"""
    try:
        results = tmdb_service.get_action_movies()
        return {"results": results}
    except Exception as e:
        logger.error(f"Failed to fetch action movies: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch action movies")

@router.get("/featured")
async def get_featured() -> Dict:
    """Get featured content for hero banner"""
    try:
        result = tmdb_service.get_featured()
        if not result:
            raise HTTPException(status_code=404, detail="No featured content found")
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to fetch featured: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch featured content")

@router.get("/search")
async def search_content(query: str = Query(..., min_length=1)) -> Dict:
    """Search movies and series"""
    try:
        results = tmdb_service.search(query)
        return {"results": results}
    except Exception as e:
        logger.error(f"Failed to search: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to search content")
