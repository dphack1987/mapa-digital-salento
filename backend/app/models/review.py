from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class ReviewCreate(BaseModel):
    """Modelo para crear una nueva reseña"""
    place_id: str = Field(..., description="ID del lugar reseñado")
    place_name: str = Field(..., min_length=2, max_length=200)
    place_type: str = Field(..., description="Tipo de lugar (ej: Restaurantes, Alojamientos)")
    user_id: str = Field(..., description="ID del usuario (puede ser anónimo)")
    user_name: str = Field(..., min_length=2, max_length=100)
    rating: int = Field(..., ge=1, le=5, description="Calificación 1-5")
    title: str = Field(..., min_length=2, max_length=200)
    comment: str = Field(..., min_length=10, max_length=2000)
    photos: List[str] = Field(default_factory=list, description="URLs de fotos")
    verified: bool = Field(default=False, description="Si el usuario visitó realmente el lugar")
    language: str = Field(default="es", pattern="^(es|en)$")


class ReviewUpdate(BaseModel):
    """Modelo para actualizar una reseña existente"""
    rating: Optional[int] = Field(None, ge=1, le=5)
    title: Optional[str] = Field(None, min_length=2, max_length=200)
    comment: Optional[str] = Field(None, min_length=10, max_length=2000)
    photos: Optional[List[str]] = None
    verified: Optional[bool] = None


class ReviewResponse(BaseModel):
    """Modelo de respuesta para reseñas"""
    id: str
    place_id: str
    place_name: str
    place_type: str
    user_id: str
    user_name: str
    rating: int
    title: str
    comment: str
    photos: List[str]
    verified: bool
    helpful: int
    language: str
    created_at: datetime
    updated_at: Optional[datetime]
    moderated: bool = False
    moderation_reason: Optional[str] = None


class ReviewStats(BaseModel):
    """Estadísticas de reseñas para un lugar"""
    place_id: str
    place_name: str
    average_rating: float
    total_reviews: int
    rating_distribution: dict  # {1: count, 2: count, ...}
    recent_reviews: List[ReviewResponse]
    top_rated_reviews: List[ReviewResponse]


class ReviewSync(BaseModel):
    """Modelo para sincronización de reseñas"""
    reviews: List[dict] = Field(default_factory=list, max_length=100)
    last_sync: Optional[datetime] = None
