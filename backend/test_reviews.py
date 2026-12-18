import os

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)
ADMIN_HEADERS = {"X-Admin-Key": os.environ.get("ADMIN_API_KEY", "test-admin-key")}


def test_create_review():
    """Test crear una nueva reseña"""
    review_data = {
        "place_id": "test-place-123",
        "place_name": "Restaurante de Prueba",
        "place_type": "Restaurantes",
        "user_id": "user-123",
        "user_name": "Juan Pérez",
        "rating": 5,
        "title": "Excelente comida",
        "comment": "La trucha estaba deliciosa y el servicio muy atento.",
        "photos": [],
        "verified": True,
        "language": "es"
    }

    response = client.post("/api/v1/reviews/", json=review_data)
    assert response.status_code == 201

    data = response.json()
    assert data["place_id"] == "test-place-123"
    assert data["rating"] == 5
    assert data["title"] == "Excelente comida"
    assert "id" in data


def test_get_review_by_id():
    """Test obtener una reseña por ID"""
    # Primero crear una reseña
    review_data = {
        "place_id": "test-place-456",
        "place_name": "Hotel de Prueba",
        "place_type": "Alojamientos",
        "user_id": "user-456",
        "user_name": "María García",
        "rating": 4,
        "title": "Buena experiencia",
        "comment": "Habitación limpia y cómoda.",
        "photos": [],
        "verified": False,
        "language": "es"
    }

    create_response = client.post("/api/v1/reviews/", json=review_data)
    review_id = create_response.json()["id"]

    # Obtener la reseña
    response = client.get(f"/api/v1/reviews/{review_id}")
    assert response.status_code == 200

    data = response.json()
    assert data["id"] == review_id
    assert data["place_name"] == "Hotel de Prueba"


def test_get_reviews_by_place():
    """Test obtener reseñas de un lugar"""
    # Crear varias reseñas para el mismo lugar
    place_id = "test-place-789"

    for i in range(3):
        review_data = {
            "place_id": place_id,
            "place_name": "Café de Prueba",
            "place_type": "Cafés",
            "user_id": f"user-{i}",
            "user_name": f"Usuario {i}",
            "rating": 4 + (i % 2),
            "title": f"Reseña {i}",
            "comment": f"Comentario de prueba {i}",
            "photos": [],
            "verified": True,
            "language": "es"
        }
        client.post("/api/v1/reviews/", json=review_data)

    # Obtener reseñas del lugar
    response = client.get(f"/api/v1/reviews/place/{place_id}")
    assert response.status_code == 200

    data = response.json()
    assert len(data) >= 3
    assert all(r["place_id"] == place_id for r in data)


def test_update_review():
    """Test actualizar una reseña"""
    # Crear reseña
    review_data = {
        "place_id": "test-place-update",
        "place_name": "Tienda de Prueba",
        "place_type": "Tiendas",
        "user_id": "user-update",
        "user_name": "Carlos López",
        "rating": 3,
        "title": "Regular",
        "comment": "Podría mejorar.",
        "photos": [],
        "verified": False,
        "language": "es"
    }

    create_response = client.post("/api/v1/reviews/", json=review_data)
    review_id = create_response.json()["id"]

    # Actualizar reseña
    update_data = {
        "rating": 5,
        "title": "¡Excelente!",
        "comment": "Mejoraron mucho, ahora es excelente."
    }

    response = client.put(f"/api/v1/reviews/{review_id}", json=update_data, headers=ADMIN_HEADERS)
    assert response.status_code == 200

    data = response.json()
    assert data["rating"] == 5
    assert data["title"] == "¡Excelente!"


def test_delete_review():
    """Test eliminar una reseña"""
    # Crear reseña
    review_data = {
        "place_id": "test-place-delete",
        "place_name": "Servicio de Prueba",
        "place_type": "Servicios",
        "user_id": "user-delete",
        "user_name": "Ana Martínez",
        "rating": 4,
        "title": "Buen servicio",
        "comment": "Atención correcta.",
        "photos": [],
        "verified": True,
        "language": "es"
    }

    create_response = client.post("/api/v1/reviews/", json=review_data)
    review_id = create_response.json()["id"]

    # Eliminar reseña
    response = client.delete(f"/api/v1/reviews/{review_id}", headers=ADMIN_HEADERS)
    assert response.status_code == 200

    data = response.json()
    assert data["success"] is True

    # Verificar que ya no existe
    get_response = client.get(f"/api/v1/reviews/{review_id}")
    assert get_response.status_code == 404


def test_mark_review_helpful():
    """Test marcar reseña como útil"""
    # Crear reseña
    review_data = {
        "place_id": "test-place-helpful",
        "place_name": "Atractivo de Prueba",
        "place_type": "Atractivos Turísticos",
        "user_id": "user-helpful",
        "user_name": "Pedro Sánchez",
        "rating": 5,
        "title": "Increíble lugar",
        "comment": "Debe visitarse sí o sí.",
        "photos": [],
        "verified": True,
        "language": "es"
    }

    create_response = client.post("/api/v1/reviews/", json=review_data)
    review_id = create_response.json()["id"]
    initial_helpful = create_response.json()["helpful"]

    # Marcar como útil
    response = client.post(f"/api/v1/reviews/{review_id}/helpful")
    assert response.status_code == 200

    # Verificar que el contador incrementó
    get_response = client.get(f"/api/v1/reviews/{review_id}")
    updated_helpful = get_response.json()["helpful"]
    assert updated_helpful == initial_helpful + 1


def test_get_review_stats():
    """Test obtener estadísticas de reseñas de un lugar"""
    place_id = "test-place-stats"

    # Crear reseñas con diferentes calificaciones
    ratings = [5, 4, 5, 3, 4]
    for i, rating in enumerate(ratings):
        review_data = {
            "place_id": place_id,
            "place_name": "Estadísticas de Prueba",
            "place_type": "Restaurantes",
            "user_id": f"user-stats-{i}",
            "user_name": f"Usuario {i}",
            "rating": rating,
            "title": f"Reseña {i}",
            "comment": f"Comentario {i}",
            "photos": [],
            "verified": True,
            "language": "es"
        }
        client.post("/api/v1/reviews/", json=review_data)

    # Obtener estadísticas
    response = client.get(f"/api/v1/reviews/stats/{place_id}")
    assert response.status_code == 200

    data = response.json()
    assert data["place_id"] == place_id
    assert data["total_reviews"] >= 5
    assert data["average_rating"] > 0
    assert "rating_distribution" in data


def test_sync_reviews():
    """Test sincronización de reseñas"""
    sync_data = {
        "reviews": [
            {
                "id": "sync-review-1",
                "place_id": "sync-place-1",
                "place_name": "Sync Place 1",
                "place_type": "Restaurantes",
                "user_id": "sync-user-1",
                "user_name": "Sync User 1",
                "rating": 5,
                "title": "Sync Review 1",
                "comment": "This is a synced review",
                "photos": [],
                "verified": True,
                "helpful": 0,
                "language": "en",
                "created_at": "2024-01-01T00:00:00"
            }
        ]
    }

    response = client.post("/api/v1/reviews/sync", json=sync_data)
    assert response.status_code == 200

    data = response.json()
    assert data["success"] is True
    assert data["imported"] >= 1


def test_search_reviews():
    """Test buscar reseñas por texto"""
    # Crear reseñas con texto específico
    keywords = ["delicioso", "excelente", "malo"]

    for i, keyword in enumerate(keywords):
        review_data = {
            "place_id": f"search-place-{i}",
            "place_name": f"Search Place {i}",
            "place_type": "Restaurantes",
            "user_id": f"search-user-{i}",
            "user_name": f"Search User {i}",
            "rating": 4,
            "title": f"La comida fue {keyword}",
            "comment": f"Opinión sobre {keyword}",
            "photos": [],
            "verified": True,
            "language": "es"
        }
        client.post("/api/v1/reviews/", json=review_data)

    # Buscar por "delicioso"
    response = client.get("/api/v1/reviews/search-results?query=delicioso")
    assert response.status_code == 200

    data = response.json()
    assert len(data) > 0
    assert any("delicioso" in r["title"].lower() or "delicioso" in r["comment"].lower() for r in data)


def test_export_reviews():
    """Test exportar todas las reseñas"""
    response = client.get("/api/v1/reviews/export/all?limit=10", headers=ADMIN_HEADERS)
    assert response.status_code == 200

    data = response.json()
    assert isinstance(data, list)
    assert len(data) <= 10


def test_invalid_rating():
    """Test validación de calificación inválida"""
    review_data = {
        "place_id": "test-place-invalid",
        "place_name": "Invalid Rating",
        "place_type": "Restaurantes",
        "user_id": "user-invalid",
        "user_name": "Invalid User",
        "rating": 6,  # Inválido (debe ser 1-5)
        "title": "Test",
        "comment": "Test comment",
        "photos": [],
        "verified": False,
        "language": "es"
    }

    response = client.post("/api/v1/reviews/", json=review_data)
    assert response.status_code == 422  # Validation error


if __name__ == "__main__":
    import pytest
    pytest.main([__file__, "-v"])
