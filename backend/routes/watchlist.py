from fastapi import APIRouter, HTTPException
from typing import List
import logging
from models.watchlist import WatchlistItem, WatchlistAddRequest, WatchlistRemoveRequest
from motor.motor_asyncio import AsyncIOMotorClient
import os

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/watchlist", tags=["watchlist"])

# Get database connection
mongo_url = os.environ.get('MONGO_URL')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'netflix_clone')]
watchlist_collection = db.watchlist

@router.post("/add")
async def add_to_watchlist(request: WatchlistAddRequest):
    """Add content to user's watchlist"""
    try:
        # Check if already in watchlist
        existing = await watchlist_collection.find_one({
            'userId': request.userId,
            'contentId': request.content.id
        })
        
        if existing:
            return {"success": True, "message": "Already in watchlist"}
        
        # Create watchlist item
        watchlist_item = WatchlistItem(
            userId=request.userId,
            contentId=request.content.id,
            content=request.content
        )
        
        # Insert into database
        await watchlist_collection.insert_one(watchlist_item.dict())
        
        return {"success": True, "message": "Added to watchlist"}
    except Exception as e:
        logger.error(f"Failed to add to watchlist: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to add to watchlist")

@router.post("/remove")
async def remove_from_watchlist(request: WatchlistRemoveRequest):
    """Remove content from user's watchlist"""
    try:
        result = await watchlist_collection.delete_one({
            'userId': request.userId,
            'contentId': request.contentId
        })
        
        if result.deleted_count == 0:
            return {"success": True, "message": "Not in watchlist"}
        
        return {"success": True, "message": "Removed from watchlist"}
    except Exception as e:
        logger.error(f"Failed to remove from watchlist: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to remove from watchlist")

@router.get("")
async def get_watchlist(userId: str):
    """Get user's watchlist"""
    try:
        cursor = watchlist_collection.find({'userId': userId})
        items = await cursor.to_list(length=100)
        
        # Extract just the content from each item
        results = [item['content'] for item in items]
        
        return {"results": results}
    except Exception as e:
        logger.error(f"Failed to fetch watchlist: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch watchlist")
