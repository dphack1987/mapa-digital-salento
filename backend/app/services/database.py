import sqlite3
import json
import os
from datetime import datetime
from typing import List, Optional, Dict, Any
from ..models.ally import AllyRegistrationCreate, AllyRegistrationResponse, VerificationStatus, BusinessType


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


db = AllyDatabase()
