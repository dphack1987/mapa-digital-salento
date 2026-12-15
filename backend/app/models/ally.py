from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum


class BusinessType(str, Enum):
    HOTEL = "hotel"
    RESTAURANT = "restaurant"
    TRANSPORT = "transport"
    GUIDE = "guide"
    SHOP = "shop"
    EXPERIENCE = "experience"
    OTHER = "other"


class VerificationStatus(str, Enum):
    PENDING = "pending"
    VERIFIED = "verified"
    REJECTED = "rejected"


class AllyRegistrationCreate(BaseModel):
    """Modelo para crear un nuevo registro de aliado"""
    businessName: str = Field(..., min_length=2, max_length=200)
    businessType: BusinessType
    contactPerson: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: str = Field(..., pattern=r"^57\d{10}$", description="Formato: 57 + 10 dígitos")
    whatsapp: Optional[str] = Field(None, pattern=r"^57\d{10}$")
    address: str = Field(..., min_length=5, max_length=500)
    location: Dict[str, Any] = Field(..., description="Coordenadas {lat, lng, address}")
    description: str = Field(..., min_length=50, max_length=2000)
    services: List[str] = Field(..., min_length=1)
    operatingHours: Dict[str, str]
    website: Optional[str] = None
    socialMedia: Optional[Dict[str, str]] = None
    images: List[str] = []
    pricing: Optional[Dict[str, Any]] = None


class AllyRegistrationResponse(BaseModel):
    """Modelo de respuesta para registro de aliado"""
    id: str
    businessName: str
    businessType: BusinessType
    contactPerson: str
    email: str
    phone: str
    whatsapp: Optional[str]
    address: str
    location: Dict[str, Any]
    description: str
    services: List[str]
    operatingHours: Dict[str, str]
    website: Optional[str]
    socialMedia: Optional[Dict[str, str]]
    images: List[str]
    pricing: Optional[Dict[str, Any]]
    verificationStatus: VerificationStatus
    verificationDate: Optional[datetime] = None
    rejectionReason: Optional[str] = None
    registrationDate: datetime
    lastUpdated: datetime
    metrics: Dict[str, int]


class VerificationAction(BaseModel):
    """Modelo para acciones de verificación"""
    action: str = Field(..., pattern=r"^(approve|reject)$")
    reason: Optional[str] = None
    notes: Optional[str] = None


class VerificationQueueItem(BaseModel):
    """Item en la cola de verificación"""
    id: str
    allyId: str
    businessName: str
    businessType: BusinessType
    email: str
    phone: str
    registrationDate: datetime
    priority: int = Field(default=0, ge=0, le=10)
    status: VerificationStatus = VerificationStatus.PENDING
    assignedTo: Optional[str] = None
    assignedAt: Optional[datetime] = None
    completedAt: Optional[datetime] = None
