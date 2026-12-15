import sqlite3
import json
import os
from datetime import datetime
from typing import List, Optional, Dict, Any
from ..models.ally import AllyRegistrationCreate, AllyRegistrationResponse, VerificationStatus, BusinessType
from ..models.review import ReviewCreate, ReviewUpdate, ReviewResponse


class AllyDatabase:
    """Servicio de base de datos SQLite para registro de aliados"""

    def __init__(self, db_path: str = None):
        if db_path is None:
            base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
            db_path = os.path.join(base_dir, 'logs', 'allies.db')
        
        self.db_path = db_path
        self._ensure_database_exists()
        self._create_tables()

    def _ensure_database_exists(self):
        """Asegura que el directorio de la base de datos existe"""
        os.makedirs(os.path.dirname(self.db_path), exist_ok=True)

    def _create_tables(self):
        """Crea las tablas necesarias si no existen"""
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()

            cursor.execute("""
                CREATE TABLE IF NOT EXISTS ally_registrations (
                    id TEXT PRIMARY KEY,
                    business_name TEXT NOT NULL,
                    business_type TEXT NOT NULL,
                    contact_person TEXT NOT NULL,
                    email TEXT NOT NULL UNIQUE,
                    phone TEXT NOT NULL,
                    whatsapp TEXT,
                    address TEXT NOT NULL,
                    location TEXT NOT NULL,
                    description TEXT NOT NULL,
                    services TEXT NOT NULL,
                    operating_hours TEXT NOT NULL,
                    website TEXT,
                    social_media TEXT,
                    images TEXT,
                    pricing TEXT,
                    verification_status TEXT NOT NULL DEFAULT 'pending',
                    verification_date TEXT,
                    rejection_reason TEXT,
                    registration_date TEXT NOT NULL,
                    last_updated TEXT NOT NULL,
                    metrics TEXT NOT NULL DEFAULT '{}'
                )
            """)

            cursor.execute("""
                CREATE TABLE IF NOT EXISTS verification_queue (
                    id TEXT PRIMARY KEY,
                    ally_id TEXT NOT NULL,
                    business_name TEXT NOT NULL,
                    business_type TEXT NOT NULL,
                    email TEXT NOT NULL,
                    phone TEXT NOT NULL,
                    registration_date TEXT NOT NULL,
                    priority INTEGER DEFAULT 0,
                    status TEXT NOT NULL DEFAULT 'pending',
                    assigned_to TEXT,
                    assigned_at TEXT,
                    completed_at TEXT,
                    notes TEXT,
                    FOREIGN KEY (ally_id) REFERENCES ally_registrations(id)
                )
            """)

            cursor.execute("CREATE INDEX IF NOT EXISTS idx_verification_status ON ally_registrations(verification_status)")
            cursor.execute("CREATE INDEX IF NOT EXISTS idx_queue_status ON verification_queue(status)")
            cursor.execute("CREATE INDEX IF NOT EXISTS idx_queue_priority ON verification_queue(priority DESC)")

            # Tabla de reseñas
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS reviews (
                    id TEXT PRIMARY KEY,
                    place_id TEXT NOT NULL,
                    place_name TEXT NOT NULL,
                    place_type TEXT NOT NULL,
                    user_id TEXT NOT NULL,
                    user_name TEXT NOT NULL,
                    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
                    title TEXT NOT NULL,
                    comment TEXT NOT NULL,
                    photos TEXT,
                    verified BOOLEAN DEFAULT FALSE,
                    helpful INTEGER DEFAULT 0,
                    language TEXT DEFAULT 'es',
                    created_at TEXT NOT NULL,
                    updated_at TEXT,
                    moderated BOOLEAN DEFAULT FALSE,
                    moderation_reason TEXT
                )
            """)

            # Índices para reseñas
            cursor.execute("CREATE INDEX IF NOT EXISTS idx_reviews_place_id ON reviews(place_id)")
            cursor.execute("CREATE INDEX IF NOT EXISTS idx_reviews_user_id ON reviews(user_id)")
            cursor.execute("CREATE INDEX IF NOT EXISTS idx_reviews_rating ON reviews(rating)")
            cursor.execute("CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON reviews(created_at DESC)")

            conn.commit()

    def create_registration(self, data: AllyRegistrationCreate) -> AllyRegistrationResponse:
        """Crea un nuevo registro de aliado"""
        ally_id = f"ally_{datetime.now().timestamp()}_{data.businessName.replace(' ', '_').lower()}"
        now = datetime.now().isoformat()
        
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            
            cursor.execute("""
                INSERT INTO ally_registrations (
                    id, business_name, business_type, contact_person, email, phone, whatsapp,
                    address, location, description, services, operating_hours, website,
                    social_media, images, pricing, verification_status, registration_date,
                    last_updated, metrics
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                ally_id,
                data.businessName,
                data.businessType.value,
                data.contactPerson,
                data.email,
                data.phone,
                data.whatsapp,
                data.address,
                json.dumps(data.location),
                data.description,
                json.dumps(data.services),
                json.dumps(data.operatingHours),
                data.website,
                json.dumps(data.socialMedia) if data.socialMedia else None,
                json.dumps(data.images),
                json.dumps(data.pricing) if data.pricing else None,
                VerificationStatus.PENDING.value,
                now,
                now,
                json.dumps({"profileViews": 0, "backlinkClicks": 0, "conversionRate": 0})
            ))

            queue_id = f"queue_{datetime.now().timestamp()}"
            cursor.execute("""
                INSERT INTO verification_queue (
                    id, ally_id, business_name, business_type, email, phone,
                    registration_date, priority, status
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                queue_id,
                ally_id,
                data.businessName,
                data.businessType.value,
                data.email,
                data.phone,
                now,
                0,
                VerificationStatus.PENDING.value
            ))
            
            conn.commit()
        
        return self.get_registration_by_id(ally_id)

    def get_registration_by_id(self, ally_id: str) -> Optional[AllyRegistrationResponse]:
        """Obtiene un registro por ID"""
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()
            
            cursor.execute("""
                SELECT * FROM ally_registrations WHERE id = ?
            """, (ally_id,))
            
            row = cursor.fetchone()
            if row:
                return self._row_to_response(row)
            return None

    def get_all_registrations(self, status: Optional[VerificationStatus] = None) -> List[AllyRegistrationResponse]:
        """Obtiene todos los registros, opcionalmente filtrados por estado"""
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()
            
            if status:
                cursor.execute("""
                    SELECT * FROM ally_registrations WHERE verification_status = ?
                    ORDER BY registration_date DESC
                """, (status.value,))
            else:
                cursor.execute("""
                    SELECT * FROM ally_registrations ORDER BY registration_date DESC
                """)
            
            return [self._row_to_response(row) for row in cursor.fetchall()]

    def update_verification_status(
        self, 
        ally_id: str, 
        status: VerificationStatus, 
        reason: Optional[str] = None
    ) -> bool:
        """Actualiza el estado de verificación de un aliado"""
        now = datetime.now().isoformat()
        
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            
            cursor.execute("""
                UPDATE ally_registrations
                SET verification_status = ?,
                    verification_date = ?,
                    rejection_reason = ?,
                    last_updated = ?
                WHERE id = ?
            """, (status.value, now if status == VerificationStatus.VERIFIED else None, reason, now, ally_id))

            if status != VerificationStatus.PENDING:
                cursor.execute("""
                    UPDATE verification_queue
                    SET status = ?, completed_at = ?
                    WHERE ally_id = ?
                """, (status.value, now, ally_id))
            
            conn.commit()
            return cursor.rowcount > 0

    def get_verification_queue(self, status: Optional[VerificationStatus] = None) -> List[Dict[str, Any]]:
        """Obtiene la cola de verificación"""
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()
            
            if status:
                cursor.execute("""
                    SELECT * FROM verification_queue
                    WHERE status = ?
                    ORDER BY priority DESC, registration_date ASC
                """, (status.value,))
            else:
                cursor.execute("""
                    SELECT * FROM verification_queue
                    ORDER BY priority DESC, registration_date ASC
                """)
            
            return [dict(row) for row in cursor.fetchall()]

    def assign_verification(self, queue_id: str, assigned_to: str) -> bool:
        """Asigna un registro de verificación a un revisor"""
        now = datetime.now().isoformat()
        
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            
            cursor.execute("""
                UPDATE verification_queue
                SET assigned_to = ?, assigned_at = ?
                WHERE id = ?
            """, (assigned_to, now, queue_id))
            
            conn.commit()
            return cursor.rowcount > 0

    def increment_metric(self, ally_id: str, metric: str) -> bool:
        """Incrementa una métrica de un aliado"""
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()

            cursor.execute("SELECT metrics FROM ally_registrations WHERE id = ?", (ally_id,))
            row = cursor.fetchone()
            if not row:
                return False
            
            metrics = json.loads(row[0])
            metrics[metric] = metrics.get(metric, 0) + 1

            if metric == "backlinkClicks":
                profile_views = metrics.get("profileViews", 0)
                backlink_clicks = metrics.get("backlinkClicks", 0)
                metrics["conversionRate"] = (profile_views / backlink_clicks * 100) if backlink_clicks > 0 else 0
            
            now = datetime.now().isoformat()
            cursor.execute("""
                UPDATE ally_registrations
                SET metrics = ?, last_updated = ?
                WHERE id = ?
            """, (json.dumps(metrics), now, ally_id))
            
            conn.commit()
            return True

    def _row_to_response(self, row: sqlite3.Row) -> AllyRegistrationResponse:
        """Convierte una fila de la base de datos a un modelo de respuesta"""
        return AllyRegistrationResponse(
            id=row["id"],
            businessName=row["business_name"],
            businessType=BusinessType(row["business_type"]),
            contactPerson=row["contact_person"],
            email=row["email"],
            phone=row["phone"],
            whatsapp=row["whatsapp"],
            address=row["address"],
            location=json.loads(row["location"]),
            description=row["description"],
            services=json.loads(row["services"]),
            operatingHours=json.loads(row["operating_hours"]),
            website=row["website"],
            socialMedia=json.loads(row["social_media"]) if row["social_media"] else None,
            images=json.loads(row["images"]),
            pricing=json.loads(row["pricing"]) if row["pricing"] else None,
            verificationStatus=VerificationStatus(row["verification_status"]),
            verificationDate=datetime.fromisoformat(row["verification_date"]) if row["verification_date"] else None,
            rejectionReason=row["rejection_reason"],
            registrationDate=datetime.fromisoformat(row["registration_date"]),
            lastUpdated=datetime.fromisoformat(row["last_updated"]),
            metrics=json.loads(row["metrics"])
        )

    # ===== Métodos para Reseñas =====

    def create_review(self, data: ReviewCreate) -> ReviewResponse:
        """Crea una nueva reseña"""
        review_id = f"REV-{datetime.now().timestamp()}-{data.user_id[:8]}"
        now = datetime.now().isoformat()

        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()

            cursor.execute("""
                INSERT INTO reviews (
                    id, place_id, place_name, place_type, user_id, user_name,
                    rating, title, comment, photos, verified, helpful, language,
                    created_at, updated_at, moderated
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                review_id,
                data.place_id,
                data.place_name,
                data.place_type,
                data.user_id,
                data.user_name,
                data.rating,
                data.title,
                data.comment,
                json.dumps(data.photos),
                data.verified,
                0,
                data.language,
                now,
                None,
                False
            ))

            conn.commit()

        return self.get_review_by_id(review_id)

    def get_review_by_id(self, review_id: str) -> Optional[ReviewResponse]:
        """Obtiene una reseña por ID"""
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()

            cursor.execute("SELECT * FROM reviews WHERE id = ?", (review_id,))
            row = cursor.fetchone()

            if row:
                return self._row_to_review_response(row)
            return None

    def get_reviews_by_place(self, place_id: str, limit: int = 50) -> List[ReviewResponse]:
        """Obtiene todas las reseñas de un lugar"""
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()

            cursor.execute("""
                SELECT * FROM reviews
                WHERE place_id = ?
                ORDER BY created_at DESC
                LIMIT ?
            """, (place_id, limit))

            return [self._row_to_review_response(row) for row in cursor.fetchall()]

    def get_reviews_by_user(self, user_id: str, limit: int = 50) -> List[ReviewResponse]:
        """Obtiene todas las reseñas de un usuario"""
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()

            cursor.execute("""
                SELECT * FROM reviews
                WHERE user_id = ?
                ORDER BY created_at DESC
                LIMIT ?
            """, (user_id, limit))

            return [self._row_to_review_response(row) for row in cursor.fetchall()]

    def update_review(self, review_id: str, data: ReviewUpdate) -> Optional[ReviewResponse]:
        """Actualiza una reseña existente"""
        now = datetime.now().isoformat()

        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()

            update_fields = []
            update_values = []

            if data.rating is not None:
                update_fields.append("rating = ?")
                update_values.append(data.rating)
            if data.title is not None:
                update_fields.append("title = ?")
                update_values.append(data.title)
            if data.comment is not None:
                update_fields.append("comment = ?")
                update_values.append(data.comment)
            if data.photos is not None:
                update_fields.append("photos = ?")
                update_values.append(json.dumps(data.photos))
            if data.verified is not None:
                update_fields.append("verified = ?")
                update_values.append(data.verified)

            if not update_fields:
                return self.get_review_by_id(review_id)

            update_fields.append("updated_at = ?")
            update_values.append(now)
            update_values.append(review_id)

            cursor.execute(f"""
                UPDATE reviews
                SET {', '.join(update_fields)}
                WHERE id = ?
            """, update_values)

            conn.commit()

        return self.get_review_by_id(review_id)

    def delete_review(self, review_id: str) -> bool:
        """Elimina una reseña"""
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            cursor.execute("DELETE FROM reviews WHERE id = ?", (review_id,))
            conn.commit()
            return cursor.rowcount > 0

    def mark_review_helpful(self, review_id: str) -> bool:
        """Incrementa el contador de 'útil' de una reseña"""
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            cursor.execute("""
                UPDATE reviews
                SET helpful = helpful + 1
                WHERE id = ?
            """, (review_id,))
            conn.commit()
            return cursor.rowcount > 0

    def get_review_stats(self, place_id: str) -> Dict[str, Any]:
        """Obtiene estadísticas de reseñas para un lugar"""
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()

            # Total y promedio
            cursor.execute("""
                SELECT
                    COUNT(*) as total,
                    AVG(rating) as avg_rating
                FROM reviews
                WHERE place_id = ?
            """, (place_id,))
            row = cursor.fetchone()
            total = row[0] if row else 0
            avg_rating = round(row[1], 1) if row and row[1] else 0.0

            # Distribución por calificación
            cursor.execute("""
                SELECT rating, COUNT(*) as count
                FROM reviews
                WHERE place_id = ?
                GROUP BY rating
            """, (place_id,))
            distribution = {i: 0 for i in range(1, 6)}
            for rating, count in cursor.fetchall():
                distribution[rating] = count

            return {
                "place_id": place_id,
                "total_reviews": total,
                "average_rating": avg_rating,
                "rating_distribution": distribution
            }

    def import_reviews(self, reviews: List[Dict[str, Any]]) -> int:
        """Importa reseñas desde el frontend (sync)"""
        imported = 0
        for r in reviews:
            if not r or 'id' not in r or 'place_id' not in r:
                continue

            review_id = r['id']
            existing = self.get_review_by_id(review_id)

            # Si no existe, crear
            if not existing:
                try:
                    self.create_review(ReviewCreate(
                        place_id=r['place_id'],
                        place_name=r.get('place_name', ''),
                        place_type=r.get('place_type', ''),
                        user_id=r['user_id'],
                        user_name=r['user_name'],
                        rating=r['rating'],
                        title=r['title'],
                        comment=r['comment'],
                        photos=r.get('photos', []),
                        verified=r.get('verified', False),
                        language=r.get('language', 'es')
                    ))
                    imported += 1
                except Exception:
                    continue
            # Si existe, actualizar si es más reciente
            else:
                remote_updated = r.get('updated_at') or r.get('created_at')
                local_updated = existing.updated_at or existing.created_at

                if remote_updated and local_updated:
                    if datetime.fromisoformat(remote_updated) > local_updated:
                        self.update_review(review_id, ReviewUpdate(
                            rating=r.get('rating'),
                            title=r.get('title'),
                            comment=r.get('comment'),
                            photos=r.get('photos'),
                            verified=r.get('verified')
                        ))
                        imported += 1

        return imported

    def get_all_reviews(self, limit: int = 100) -> List[ReviewResponse]:
        """Obtiene todas las reseñas (para exportación)"""
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()

            cursor.execute("""
                SELECT * FROM reviews
                ORDER BY created_at DESC
                LIMIT ?
            """, (limit,))

            return [self._row_to_review_response(row) for row in cursor.fetchall()]

    def _row_to_review_response(self, row: sqlite3.Row) -> ReviewResponse:
        """Convierte una fila de la base de datos a un modelo de respuesta de reseña"""
        return ReviewResponse(
            id=row["id"],
            place_id=row["place_id"],
            place_name=row["place_name"],
            place_type=row["place_type"],
            user_id=row["user_id"],
            user_name=row["user_name"],
            rating=row["rating"],
            title=row["title"],
            comment=row["comment"],
            photos=json.loads(row["photos"]) if row["photos"] else [],
            verified=bool(row["verified"]),
            helpful=row["helpful"],
            language=row["language"],
            created_at=datetime.fromisoformat(row["created_at"]),
            updated_at=datetime.fromisoformat(row["updated_at"]) if row["updated_at"] else None,
            moderated=bool(row["moderated"]),
            moderation_reason=row["moderation_reason"]
        )


db = AllyDatabase()
