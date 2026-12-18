from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional
from ..core.security import require_admin
from ..models.review import ReviewCreate, ReviewUpdate, ReviewResponse, ReviewStats, ReviewSync
from ..services.database import db

router = APIRouter(prefix="/api/v1/reviews", tags=["reviews"])


@router.post("/", response_model=ReviewResponse, status_code=201)
async def create_review(review: ReviewCreate):
    """
    Crea una nueva reseña
    """
    try:
        result = db.create_review(review)
        return result
    except Exception as e:
        print(f"[reviews] error creando reseña: {e}")
        raise HTTPException(status_code=400, detail="No se pudo crear la reseña")


@router.get("/search-results")
async def search_reviews(
    query: str = Query(..., min_length=2),
    language: Optional[str] = Query(None, pattern="^(es|en)$")
):
    """
    Busca reseñas por texto en título, comentario o nombre del lugar
    """
    all_reviews = db.get_all_reviews(limit=500)
    query_lower = query.lower()

    filtered = [
        r for r in all_reviews
        if (
            (not language or r.language == language) and
            (
                query_lower in r.title.lower() or
                query_lower in r.comment.lower() or
                query_lower in r.place_name.lower()
            )
        )
    ]

    return filtered[:50]


@router.get("/{review_id}", response_model=ReviewResponse)
async def get_review(review_id: str):
    """
    Obtiene una reseña por ID
    """
    review = db.get_review_by_id(review_id)
    if not review:
        raise HTTPException(status_code=404, detail="Reseña no encontrada")
    return review


@router.get("/place/{place_id}", response_model=List[ReviewResponse])
async def get_reviews_by_place(
    place_id: str,
    limit: int = Query(50, ge=1, le=100)
):
    """
    Obtiene todas las reseñas de un lugar
    """
    return db.get_reviews_by_place(place_id, limit)


@router.get("/user/{user_id}", response_model=List[ReviewResponse])
async def get_reviews_by_user(
    user_id: str,
    limit: int = Query(50, ge=1, le=100)
):
    """
    Obtiene todas las reseñas de un usuario
    """
    return db.get_reviews_by_user(user_id, limit)


@router.put("/{review_id}", response_model=ReviewResponse)
async def update_review(review_id: str, review: ReviewUpdate, _: None = Depends(require_admin)):
    """
    Actualiza una reseña existente
    """
    updated = db.update_review(review_id, review)
    if not updated:
        raise HTTPException(status_code=404, detail="Reseña no encontrada")
    return updated


@router.delete("/{review_id}")
async def delete_review(review_id: str, _: None = Depends(require_admin)):
    """
    Elimina una reseña
    """
    success = db.delete_review(review_id)
    if not success:
        raise HTTPException(status_code=404, detail="Reseña no encontrada")
    return {"success": True, "message": "Reseña eliminada"}


@router.post("/{review_id}/helpful")
async def mark_review_helpful(review_id: str):
    """
    Marca una reseña como útil
    """
    success = db.mark_review_helpful(review_id)
    if not success:
        raise HTTPException(status_code=404, detail="Reseña no encontrada")
    return {"success": True, "message": "Reseña marcada como útil"}


@router.get("/stats/{place_id}", response_model=ReviewStats)
async def get_review_stats(place_id: str):
    """
    Obtiene estadísticas de reseñas para un lugar
    """
    stats = db.get_review_stats(place_id)
    recent_reviews = db.get_reviews_by_place(place_id, limit=5)

    # Top rated reviews (rating >= 4)
    all_reviews = db.get_reviews_by_place(place_id, limit=100)
    top_rated = [r for r in all_reviews if r.rating >= 4][:3]

    return ReviewStats(
        place_id=stats["place_id"],
        place_name="",  # Se puede obtener del lugar
        average_rating=stats["average_rating"],
        total_reviews=stats["total_reviews"],
        rating_distribution=stats["rating_distribution"],
        recent_reviews=recent_reviews,
        top_rated_reviews=top_rated
    )


@router.post("/sync")
async def sync_reviews(sync_data: ReviewSync):
    """
    Sincroniza reseñas desde el frontend
    Importa reseñas del localStorage y devuelve las actualizadas del backend
    """
    try:
        imported = db.import_reviews(sync_data.reviews)
        all_reviews = db.get_all_reviews(limit=500)

        return {
            "success": True,
            "imported": imported,
            "total_backend": len(all_reviews),
            "reviews": all_reviews
        }
    except Exception as e:
        print(f"[reviews] error en sync: {e}")
        raise HTTPException(status_code=400, detail="No se pudo sincronizar")


@router.get("/export/all", response_model=List[ReviewResponse])
async def export_reviews(
    limit: int = Query(100, ge=1, le=1000),
    _: None = Depends(require_admin),
):
    """
    Exporta todas las reseñas (para análisis/backup)
    """
    return db.get_all_reviews(limit)
