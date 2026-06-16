# Implementation Plan: Issue #25 - Flight Detail Page

**Issue:** [#25 - Flight detail page (/flights/:id)](https://github.com/IBM/galaxium-travels/issues/25)  
**Labels:** `enhancement`, `roadmap`, `tier-1`, `area/fullstack`  
**Estimated Effort:** ~2-3 hours  
**Created:** 2026-06-16

---

## 🎯 Objective

Create a dedicated flight detail page (`/flights/:id`) with rich information about each flight, making flight cards clickable and providing users with comprehensive details before booking.

---

## 📊 Current State Analysis

### What Exists ✅
- Flight listing page with search/filter functionality
- FlightCard component showing basic info (origin, destination, times, price, seats)
- Backend GET `/flights` endpoint (returns all flights)
- Booking flow with UserIdentification and BookingModal
- React Router setup with 3 routes (/, /flights, /bookings)
- Type definitions for Flight, Booking, User

### What's Missing ❌
- FlightCard is not clickable (no navigation)
- No detail page route (`/flights/:id`)
- No backend endpoint for single flight (`GET /flights/:id`)
- No place to show amenities, policies, ship details, or mission timeline
- No mock data for enhanced flight information

---

## 🏗️ Architecture Design

### Backend Changes

#### 1. New Service Function
**File:** `booking_system_backend/services/flight.py`

```python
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
```

#### 2. New REST Endpoint
**File:** `booking_system_backend/server.py`

```python
@app.get("/flights/{flight_id}", response_model=Union[FlightOut, ErrorResponse], tags=["Flights"])
def get_flight_endpoint(flight_id: int, db: Session = Depends(get_db)):
    """Get details of a specific flight by ID."""
    return flight.get_flight_by_id(db, flight_id)
```

#### 3. New MCP Tool (Optional)
**File:** `booking_system_backend/server.py`

```python
@mcp.tool()
def get_flight(flight_id: int) -> FlightOut:
    """Get details of a specific flight by ID."""
    db = SessionLocal()
    try:
        result = flight.get_flight_by_id(db, flight_id)
        if isinstance(result, ErrorResponse):
            raise Exception(result.details or result.error)
        return result
    finally:
        db.close()
```

### Frontend Changes

#### 1. New API Function
**File:** `booking_system_frontend/src/services/api.ts`

```typescript
/**
 * Get a specific flight by ID
 */
export const getFlight = async (
  flightId: number
): Promise<Flight | ErrorResponse> => {
  const response = await api.get<Flight | ErrorResponse>(`/flights/${flightId}`);
  return response.data;
};
```

#### 2. New Page Component
**File:** `booking_system_frontend/src/pages/FlightDetail.tsx`

Component structure:
- Fetch flight data using `useParams()` and `useEffect()`
- Display comprehensive flight information in 6 sections
- Include booking CTA that opens UserIdentification/BookingModal
- Handle loading and error states

#### 3. Router Update
**File:** `booking_system_frontend/src/App.tsx`

```typescript
<Route path="/flights/:id" element={<FlightDetail />} />
```

#### 4. FlightCard Update
**File:** `booking_system_frontend/src/components/flights/FlightCard.tsx`

- Make entire card clickable (except "Book Now" button)
- Use `useNavigate()` to navigate to `/flights/:id`
- Add hover effects to indicate clickability
- Prevent event bubbling on "Book Now" button

---

## 🎨 Flight Detail Page Design

### Page Sections (Top to Bottom)

#### 1. Hero Section - Route Header
**Purpose:** Immediate flight identification and key details

**Content:**
- Large origin → destination display with arrow icon
- Flight number badge (e.g., "Flight #5")
- Departure date, time, and location
- Arrival date, time, and location
- Flight duration (calculated)
- Price (prominent, large font)
- Seats available indicator with color coding

**Layout:** Full-width hero with gradient background

---

#### 2. Ship/Aircraft Details Card
**Purpose:** Build trust and excitement about the spacecraft

**Data Structure:**
```typescript
interface ShipDetails {
  name: string;           // e.g., "Starship Endeavour"
  model: string;          // e.g., "Orion-Class Deep Space Cruiser"
  manufacturer: string;   // e.g., "SpaceX Interplanetary"
  capacity: number;       // Total passenger capacity
  yearBuilt: string;      // e.g., "2024"
  features: string[];     // e.g., ["Artificial Gravity", "Radiation Shielding"]
}
```

**Content:**
- Ship name and model
- Manufacturer
- Year built
- Total capacity
- Key features (badges/chips)
- Optional: Ship image placeholder

**Layout:** Glass card with icon and feature badges

---

#### 3. Amenities Grid - By Class
**Purpose:** Show what passengers get in each class

**Data Structure:**
```typescript
interface ClassAmenities {
  economy: string[];      // e.g., ["Standard Seat", "Meal Service", "Entertainment"]
  business: string[];     // e.g., ["Lie-flat Seat", "Premium Meals", "Priority Boarding"]
  galaxium: string[];     // e.g., ["Private Suite", "Gourmet Dining", "Spa Access"]
}
```

**Content:**
- 3-column grid (Economy | Business | Galaxium)
- Class name header with icon
- List of amenities with checkmark icons
- Visual hierarchy showing upgrade benefits
- Price difference indicators (optional)

**Layout:** 
- Desktop: 3 columns
- Tablet: 2 columns (Galaxium wraps)
- Mobile: 1 column (stacked)

**Amenities Examples:**

**Economy:**
- Standard reclining seat
- Complimentary meal service
- In-flight entertainment system
- Personal storage locker
- Standard baggage allowance

**Business:**
- Lie-flat seat with privacy divider
- Premium meal selection
- Priority boarding and deplaning
- Enhanced entertainment system
- Increased baggage allowance
- Access to departure lounge

**Galaxium (First Class):**
- Private suite with bed
- Gourmet dining with chef
- Personal concierge service
- Spa and wellness facilities
- Premium baggage service
- VIP lounge access
- Zero-gravity experience chamber

---

#### 4. Policies Section
**Purpose:** Set clear expectations about baggage and cancellations

**Data Structure:**
```typescript
interface FlightPolicies {
  baggage: {
    carryOn: string;      // e.g., "1 bag, 10kg max"
    checked: string;      // e.g., "2 bags, 50kg total"
    excess: string;       // e.g., "$150 per additional bag"
  };
  cancellation: {
    policy: string;       // e.g., "Free cancellation up to 48h before departure"
    fee: string;          // e.g., "50% refund within 24h"
    refund: string;       // e.g., "Full refund if cancelled 48h+ before"
  };
}
```

**Content:**

**Baggage Policy:**
- Carry-on allowance
- Checked baggage allowance
- Excess baggage fees
- Special items policy

**Cancellation Policy:**
- Free cancellation window
- Cancellation fees by timeframe
- Refund processing time
- Change/modification policy

**Layout:** Two-column grid (Baggage | Cancellation)

---

#### 5. Mission Timeline
**Purpose:** Visualize the journey phases

**Data Structure:**
```typescript
interface MissionPhase {
  phase: string;          // e.g., "Launch", "Transfer Burn"
  time: string;           // e.g., "T+0:00", "T+2:30"
  description: string;    // Brief description
  icon: string;           // Icon name (Rocket, Zap, Orbit, etc.)
}
```

**5 Mission Phases:**

1. **Launch** (T+0:00)
   - Icon: Rocket
   - Description: "Departure from [origin] spaceport with main engine ignition"

2. **Transfer Burn** (T+[calculated])
   - Icon: Zap
   - Description: "Main engine burn to establish trajectory toward [destination]"

3. **Coast Phase** (T+[calculated])
   - Icon: Navigation
   - Description: "Unpowered flight through space, passengers may move about cabin"

4. **Orbital Insertion** (T+[calculated])
   - Icon: Orbit
   - Description: "Approach and orbital capture around [destination]"

5. **Landing** (T+[arrival])
   - Icon: MapPin
   - Description: "Final descent and touchdown at [destination] spaceport"

**Layout:** Horizontal timeline with connecting line, responsive to vertical on mobile

---

#### 6. Prominent CTA Section
**Purpose:** Drive booking conversions

**Content:**
- Large "Book This Flight" button (cosmic-purple gradient)
- Secondary "Save for Later" button (outline style) - future feature
- Price reminder with "from" prefix
- Seats available warning (if < 10 seats)
- Trust indicators (e.g., "Secure booking", "Instant confirmation")

**Layout:** Sticky bottom bar on mobile, fixed section on desktop

---

## 📦 Mock Data Strategy

Since we don't have extended flight data in the database, we'll create a **deterministic mock data generator** based on flight properties.

### Implementation Approach

**File:** `booking_system_frontend/src/utils/flightMockData.ts`

```typescript
export const generateFlightDetails = (flight: Flight) => {
  return {
    ship: generateShipDetails(flight),
    amenities: generateAmenities(flight),
    policies: generatePolicies(flight),
    timeline: generateMissionTimeline(flight)
  };
};
```

### Ship Name Generation Logic

**Strategy:** Use flight_id modulo to select from predefined ship names

```typescript
const SHIP_NAMES = [
  { name: "Starship Endeavour", model: "Orion-Class Deep Space Cruiser" },
  { name: "Cosmic Voyager", model: "Artemis-Class Transport" },
  { name: "Nebula Explorer", model: "Apollo-Class Liner" },
  { name: "Stellar Pathfinder", model: "Mercury-Class Shuttle" },
  { name: "Galactic Pioneer", model: "Titan-Class Heavy Cruiser" },
];

const shipIndex = flight.flight_id % SHIP_NAMES.length;
```

**Capacity Logic:**
- Short routes (< 5 days): 100-150 passengers
- Medium routes (5-10 days): 150-250 passengers
- Long routes (> 10 days): 250-400 passengers

**Features Logic:**
- All ships: "Artificial Gravity", "Radiation Shielding", "Life Support"
- Long routes add: "Hydroponics Bay", "Medical Facility"
- High-capacity add: "Recreation Deck", "Observation Lounge"

### Amenities Generation Logic

**Base Amenities (All Classes):**
- Seat/accommodation
- Meal service
- Entertainment system
- Storage

**Progressive Enhancement:**
- Economy: Basic versions
- Business: Enhanced versions + extras
- Galaxium: Premium versions + luxury extras

**Route-Specific:**
- Long routes (> 7 days): Add "Extended comfort features"
- Popular routes: Add "Priority services"

### Policies Generation Logic

**Baggage:**
- Economy: 1 carry-on (10kg), 1 checked (23kg)
- Business: 2 carry-on (15kg), 2 checked (32kg each)
- Galaxium: 3 carry-on (20kg), 3 checked (32kg each)
- Excess: $150 per additional bag

**Cancellation:**
- > 48h before: Full refund
- 24-48h before: 50% refund
- < 24h before: No refund
- Processing: 5-7 business days

### Timeline Generation Logic

**Strategy:** Distribute phases proportionally across flight duration

```typescript
const duration = calculateDuration(flight.departure_time, flight.arrival_time);
const phases = [
  { phase: "Launch", percentage: 0 },
  { phase: "Transfer Burn", percentage: 0.05 },
  { phase: "Coast Phase", percentage: 0.15 },
  { phase: "Orbital Insertion", percentage: 0.90 },
  { phase: "Landing", percentage: 1.0 }
];
```

**Time Calculation:**
```typescript
const phaseTime = departureTime + (duration * phase.percentage);
```

---

## 🔄 User Flow

```
Flights List Page
    ↓ (Click FlightCard)
Flight Detail Page
    ↓ (Click "Book This Flight")
User Logged In?
    ├─ No → UserIdentification Modal
    │         ↓ (Sign In/Register)
    └─ Yes → BookingModal
                ↓ (Confirm Booking)
            Success Toast
                ↓ (Redirect)
            My Bookings Page
```

**Alternative Flows:**
- Click browser back → Return to Flights List
- Click logo/nav → Navigate away
- Direct URL access → Load flight detail directly

---

## 🎯 Acceptance Criteria

### Navigation ✅
- [ ] FlightCard is clickable (entire card except "Book Now" button)
- [ ] Clicking card navigates to `/flights/:id`
- [ ] URL parameter correctly identifies flight
- [ ] Back button returns to flights list
- [ ] Direct URL access works (e.g., `/flights/5`)

### Data Display ✅
- [ ] Route header shows all flight information
- [ ] Ship details card displays mock ship information
- [ ] Amenities grid shows 3 classes with distinct features
- [ ] Baggage policy clearly displayed
- [ ] Cancellation policy clearly displayed
- [ ] Mission timeline shows 5 phases with times

### Booking Flow ✅
- [ ] "Book This Flight" button prominent and accessible
- [ ] Clicking CTA opens UserIdentification (if not logged in)
- [ ] Clicking CTA opens BookingModal (if logged in)
- [ ] Booking flow works identically to FlightCard booking
- [ ] Success redirects to My Bookings

### Error Handling ✅
- [ ] Invalid flight ID shows error message
- [ ] Non-existent flight shows 404-style message
- [ ] Network errors handled gracefully
- [ ] Loading state shown while fetching

### Responsive Design ✅
- [ ] Mobile: Single column layout
- [ ] Tablet: 2-column amenities grid
- [ ] Desktop: 3-column amenities grid
- [ ] All sections readable on all screen sizes
- [ ] CTA sticky on mobile, fixed on desktop

### Accessibility ✅
- [ ] Semantic HTML structure
- [ ] Proper heading hierarchy (h1 → h2 → h3)
- [ ] Keyboard navigation works
- [ ] Screen reader friendly
- [ ] Focus indicators visible
- [ ] Color contrast meets WCAG AA

---

## 🛠️ Implementation Steps

### Step-by-Step Breakdown

1. **Backend Endpoint** (~20 min)
   - Add `get_flight_by_id()` to `services/flight.py`
   - Add GET `/flights/{flight_id}` endpoint to `server.py`
   - Add MCP tool (optional)
   - Test with Swagger UI

2. **Frontend API Function** (~10 min)
   - Add `getFlight()` to `services/api.ts`
   - Test with console.log

3. **Mock Data Utilities** (~30 min)
   - Create `utils/flightMockData.ts`
   - Implement ship details generator
   - Implement amenities generator
   - Implement policies generator
   - Implement timeline generator
   - Add TypeScript interfaces

4. **FlightDetail Page Component** (~60 min)
   - Create `pages/FlightDetail.tsx`
   - Implement data fetching with useParams
   - Build hero section
   - Build ship details card
   - Build amenities grid
   - Build policies section
   - Build mission timeline
   - Build CTA section
   - Add loading and error states

5. **Router Configuration** (~5 min)
   - Add route to `App.tsx`
   - Test navigation

6. **FlightCard Clickability** (~15 min)
   - Add onClick handler to card
   - Prevent event bubbling on button
   - Add hover effects
   - Add cursor pointer

7. **Styling and Polish** (~20 min)
   - Ensure space theme consistency
   - Add animations with Framer Motion
   - Responsive design testing
   - Icon selection and placement

8. **Testing** (~20 min)
   - Test all user flows
   - Test edge cases
   - Test responsive layouts
   - Fix any bugs

**Total Estimated Time:** ~2.5-3 hours

---

## 🎨 Design Tokens

### Colors
```typescript
// Primary
cosmic-purple: #6366F1
nebula-pink: #EC4899

// Background
space-black: #0A0E27
space-gray: #1E293B

// Text
star-white: #F8FAFC
star-gray: #94A3B8

// Accents
alien-green: #10B981
solar-orange: #F59E0B
```

### Spacing
```typescript
// Section gaps
space-y-8: 2rem vertical spacing

// Card padding
p-6: 1.5rem padding

// Grid gaps
gap-6: 1.5rem gap
gap-4: 1rem gap
```

### Typography
```typescript
// Page title
text-4xl font-bold: 2.25rem, 700 weight

// Section headers
text-2xl font-semibold: 1.5rem, 600 weight

// Subsection headers
text-xl font-medium: 1.25rem, 500 weight

// Body text
text-base: 1rem

// Captions
text-sm text-star-white/70: 0.875rem, 70% opacity
```

### Components
```typescript
// Glass card
glass-card: backdrop-blur-md bg-white/5 border border-white/10

// Gradient button
bg-cosmic-gradient: linear-gradient(135deg, #6366F1, #EC4899)

// Hover effects
hover:scale-105 transition-transform duration-300
```

---

## 🔍 Testing Checklist

### Manual Testing

**Navigation:**
- [ ] Navigate from flights list to detail page
- [ ] Test browser back button
- [ ] Test direct URL access (`/flights/5`)
- [ ] Test invalid flight ID (`/flights/999`)
- [ ] Test navigation from detail page to other pages

**Data Display:**
- [ ] Verify all mock data displays correctly
- [ ] Test with different flight IDs (1-10)
- [ ] Verify timeline calculations are correct
- [ ] Check amenities show for all classes
- [ ] Verify policies display properly

**Booking Flow:**
- [ ] Test booking when not logged in
- [ ] Test booking when logged in
- [ ] Verify modal opens correctly
- [ ] Test successful booking flow
- [ ] Verify redirect to My Bookings

**Responsive Design:**
- [ ] Test on mobile (320px, 375px, 414px)
- [ ] Test on tablet (768px, 1024px)
- [ ] Test on desktop (1280px, 1920px)
- [ ] Verify amenities grid responsiveness
- [ ] Check CTA button positioning

**Edge Cases:**
- [ ] Flight with 0 seats available
- [ ] Flight with very long route names
- [ ] Flight with past departure time
- [ ] Network timeout during fetch
- [ ] Rapid navigation (click multiple cards quickly)

### Automated Testing (Future)
- Unit tests for mock data generators
- Integration tests for API calls
- E2E tests for booking flow

---

## 📝 Implementation Notes

### Technical Decisions

**Why Mock Data?**
- No schema changes required (tier-1 priority)
- Faster implementation
- Easy to replace with real data later
- Deterministic (same flight always shows same details)

**Why Deterministic Generation?**
- Consistency across page refreshes
- Predictable for testing
- Users see same details if they return
- Based on flight_id ensures uniqueness

**Why Client-Side Generation?**
- No backend changes needed
- Instant rendering (no API delay)
- Easy to modify/extend
- Keeps backend simple

### Future Enhancements

**Phase 2 (After Initial Implementation):**
- Add real ship data to database
- Add real amenities configuration
- Add flight reviews/ratings (issue #38)
- Add destination conditions widget (issue #39)
- Add price alerts (issue #40)

**Phase 3 (Polish):**
- Add ship images/photos
- Add 3D seat map preview
- Add weather/space conditions
- Add similar flights recommendations

### Performance Considerations

**Optimization Strategies:**
- Memoize mock data generation with useMemo
- Lazy load images (when added)
- Code split FlightDetail page
- Cache flight data in memory (short TTL)

**Bundle Size:**
- Mock data adds ~5KB
- Icons add ~2KB per icon
- Total page size: ~50KB (acceptable)

---

## 🚀 Deployment Checklist

### Pre-Deployment
- [ ] All acceptance criteria met
- [ ] Manual testing completed
- [ ] Code reviewed
- [ ] No console errors
- [ ] No TypeScript errors
- [ ] Responsive design verified

### Deployment
- [ ] Backend deployed first (new endpoint)
- [ ] Frontend deployed second (new page)
- [ ] Verify production build works
- [ ] Test on production environment

### Post-Deployment
- [ ] Monitor error logs
- [ ] Check analytics for page views
- [ ] Gather user feedback
- [ ] Plan next iteration

---

## 📚 Related Issues

**Dependencies:**
- None (standalone feature)

**Enables Future Work:**
- #38 - Reviews & ratings (depends on flight detail page)
- #39 - Destination conditions (depends on flight detail page)
- #40 - Price alerts (depends on flight detail page)

**Related:**
- #26 - My Trip detail page (similar pattern)
- #32 - Destination detail pages (similar structure)

---

## 🎉 Success Metrics

**User Engagement:**
- % of users who click through to detail page
- Average time spent on detail page
- Booking conversion rate from detail page vs. list page

**Technical:**
- Page load time < 1 second
- Zero JavaScript errors
- 100% responsive design coverage

**Business:**
- Increased booking confidence
- Reduced support questions about flights
- Higher perceived value of service

---

## 📞 Support & Questions

For questions or issues during implementation:
1. Review this plan document
2. Check AGENTS.md for non-obvious patterns
3. Refer to architecture rules in `.bob/rules/`
4. Test incrementally after each step

---

**Plan Created:** 2026-06-16  
**Last Updated:** 2026-06-16  
**Status:** Ready for Implementation  
**Estimated Completion:** 2.5-3 hours

---

*"Explore the cosmos, one booking at a time!"* 🚀✨