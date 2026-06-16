from sqlalchemy.orm import Session
from models import Flight
from schemas import FlightOut, ErrorResponse


def list_flights(db: Session) -> list[FlightOut]:
    """List all available flights."""
    flights = db.query(Flight).all()
    return [FlightOut.model_validate(f) for f in flights]


def get_flight_by_id(db: Session, flight_id: int) -> FlightOut | ErrorResponse:
    """Get a single flight by ID."""
    flight = db.query(Flight).filter(Flight.flight_id == flight_id).first()
    if not flight:
        return ErrorResponse(
            success=False,
            error="Flight not found",
            error_code="FLIGHT_NOT_FOUND",
            details=f"No flight with ID {flight_id} exists"
        )
    return FlightOut.model_validate(flight)
