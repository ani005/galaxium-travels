import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { Flight } from '../types';
import { LoadingSpinner, Button, Card } from '../components/common';
import { UserIdentification } from '../components/user/UserIdentification';
import { BookingModal } from '../components/bookings/BookingModal';
import { getFlight, isErrorResponse } from '../services/api';
import { generateFlightDetails } from '../utils/flightMockData';
import { useUser } from '../hooks/useUser';
import {
  ArrowRight,
  Plane,
  Clock,
  Users,
  Rocket,
  Zap,
  Navigation,
  MapPin,
  Check,
  Package,
  XCircle,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { formatCurrency, formatDate, formatTime, calculateDuration } from '../utils/formatters';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

export const FlightDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useUser();
  
  const [flight, setFlight] = useState<Flight | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);

  // Generate mock data using useMemo for performance
  const flightDetails = useMemo(() => {
    return flight ? generateFlightDetails(flight) : null;
  }, [flight]);

  useEffect(() => {
    loadFlight();
  }, [id]);

  const loadFlight = async () => {
    if (!id) {
      toast.error('Invalid flight ID');
      navigate('/flights');
      return;
    }

    setIsLoading(true);
    try {
      const result = await getFlight(parseInt(id));
      
      if (isErrorResponse(result)) {
        toast.error(result.details || result.error);
        navigate('/flights');
        return;
      }
      
      setFlight(result);
    } catch (error: any) {
      toast.error(error.details || error.error || 'Failed to load flight');
      navigate('/flights');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBookFlight = () => {
    if (!user) {
      setShowUserModal(true);
    } else {
      setShowBookingModal(true);
    }
  };

  const handleUserIdentified = () => {
    setShowBookingModal(true);
  };

  const handleBookingSuccess = () => {
    navigate('/bookings');
  };

  const getPhaseIcon = (iconName: string) => {
    switch (iconName) {
      case 'Rocket': return <Rocket size={24} />;
      case 'Zap': return <Zap size={24} />;
      case 'Navigation': return <Navigation size={24} />;
      case 'MapPin': return <MapPin size={24} />;
      default: return <Plane size={24} />;
    }
  };

  if (isLoading) {
    return <LoadingSpinner size="lg" text="Loading flight details..." />;
  }

  if (!flight || !flightDetails) {
    return null;
  }

  const isLowSeats = flight.seats_available <= 10;
  const isSoldOut = flight.seats_available === 0;

  return (
    <div className="space-y-8">
      {/* Back Button */}
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => navigate('/flights')}
        className="flex items-center gap-2 text-star-white/70 hover:text-star-white transition-colors"
      >
        <ArrowLeft size={20} />
        <span>Back to Flights</span>
      </motion.button>

      {/* Hero Section - Route Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-8 bg-cosmic-gradient"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-white/20 rounded-full text-xs font-semibold text-white">
                Flight #{flight.flight_id}
              </span>
            </div>
            
            <div className="flex items-center gap-4 mb-4">
              <h1 className="text-3xl md:text-4xl font-bold text-white">
                {flight.origin}
              </h1>
              <ArrowRight className="text-white" size={32} />
              <h1 className="text-3xl md:text-4xl font-bold text-white">
                {flight.destination}
              </h1>
            </div>

            <div className="grid grid-cols-2 gap-4 text-white/90">
              <div>
                <p className="text-sm text-white/70 mb-1">Departure</p>
                <p className="font-medium">{formatDate(flight.departure_time, 'MMM dd, yyyy')}</p>
                <p className="text-xl font-bold">{formatTime(flight.departure_time)}</p>
              </div>
              <div>
                <p className="text-sm text-white/70 mb-1">Arrival</p>
                <p className="font-medium">{formatDate(flight.arrival_time, 'MMM dd, yyyy')}</p>
                <p className="text-xl font-bold">{formatTime(flight.arrival_time)}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-4 text-white/80">
              <Clock size={16} />
              <span className="text-sm">
                Duration: {calculateDuration(flight.departure_time, flight.arrival_time)}
              </span>
            </div>
          </div>

          <div className="text-center md:text-right">
            <p className="text-sm text-white/70 mb-2">From</p>
            <p className="text-4xl font-bold text-white mb-2">
              {formatCurrency(flight.price)}
            </p>
            <p className="text-sm text-white/70 mb-4">per passenger</p>
            
            <div className="flex items-center justify-center md:justify-end gap-2">
              <Users size={16} className={isLowSeats ? 'text-solar-orange' : 'text-white'} />
              <span className={`text-sm font-semibold ${isLowSeats ? 'text-solar-orange' : 'text-white'}`}>
                {isSoldOut ? 'Sold Out' : `${flight.seats_available} seats left`}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Ship Details Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <div className="flex items-start gap-4 mb-4">
            <div className="p-3 rounded-lg bg-cosmic-gradient">
              <Plane className="text-white" size={32} />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-star-white mb-1">
                {flightDetails.ship.name}
              </h2>
              <p className="text-star-white/70">{flightDetails.ship.model}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div>
              <p className="text-xs text-star-white/60 mb-1">Manufacturer</p>
              <p className="text-sm font-medium text-star-white">{flightDetails.ship.manufacturer}</p>
            </div>
            <div>
              <p className="text-xs text-star-white/60 mb-1">Year Built</p>
              <p className="text-sm font-medium text-star-white">{flightDetails.ship.yearBuilt}</p>
            </div>
            <div>
              <p className="text-xs text-star-white/60 mb-1">Capacity</p>
              <p className="text-sm font-medium text-star-white">{flightDetails.ship.capacity} passengers</p>
            </div>
            <div>
              <p className="text-xs text-star-white/60 mb-1">Class</p>
              <p className="text-sm font-medium text-star-white">Deep Space</p>
            </div>
          </div>

          <div>
            <p className="text-sm text-star-white/60 mb-2">Key Features</p>
            <div className="flex flex-wrap gap-2">
              {flightDetails.ship.features.map((feature, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs text-star-white"
                >
                  {feature}
                </span>
              ))}
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Amenities Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className="text-2xl font-bold text-star-white mb-4">Travel Classes & Amenities</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Economy */}
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-lg bg-white/5">
                <Users className="text-star-white" size={20} />
              </div>
              <h3 className="text-xl font-semibold text-star-white">Economy</h3>
            </div>
            <ul className="space-y-2">
              {flightDetails.amenities.economy.map((amenity, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-star-white/80">
                  <Check size={16} className="text-alien-green mt-0.5 flex-shrink-0" />
                  <span>{amenity}</span>
                </li>
              ))}
            </ul>
          </Card>

          {/* Business */}
          <Card className="border-2 border-cosmic-purple">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-lg bg-cosmic-gradient">
                <Sparkles className="text-white" size={20} />
              </div>
              <h3 className="text-xl font-semibold text-star-white">Business</h3>
            </div>
            <ul className="space-y-2">
              {flightDetails.amenities.business.map((amenity, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-star-white/80">
                  <Check size={16} className="text-cosmic-purple mt-0.5 flex-shrink-0" />
                  <span>{amenity}</span>
                </li>
              ))}
            </ul>
          </Card>

          {/* Galaxium */}
          <Card className="border-2 border-nebula-pink md:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-lg bg-gradient-to-r from-cosmic-purple to-nebula-pink">
                <Sparkles className="text-white" size={20} />
              </div>
              <h3 className="text-xl font-semibold text-star-white">Galaxium</h3>
              <span className="ml-auto px-2 py-1 bg-nebula-pink/20 rounded text-xs text-nebula-pink font-semibold">
                First Class
              </span>
            </div>
            <ul className="space-y-2">
              {flightDetails.amenities.galaxium.map((amenity, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-star-white/80">
                  <Check size={16} className="text-nebula-pink mt-0.5 flex-shrink-0" />
                  <span>{amenity}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </motion.div>

      {/* Policies Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h2 className="text-2xl font-bold text-star-white mb-4">Policies</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Baggage Policy */}
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <Package className="text-cosmic-purple" size={24} />
              <h3 className="text-xl font-semibold text-star-white">Baggage Policy</h3>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-star-white/60 mb-1">Carry-on</p>
                <p className="text-star-white">{flightDetails.policies.baggage.carryOn}</p>
              </div>
              <div>
                <p className="text-sm text-star-white/60 mb-1">Checked Baggage</p>
                <p className="text-star-white">{flightDetails.policies.baggage.checked}</p>
              </div>
              <div>
                <p className="text-sm text-star-white/60 mb-1">Excess Baggage</p>
                <p className="text-star-white">{flightDetails.policies.baggage.excess}</p>
              </div>
            </div>
          </Card>

          {/* Cancellation Policy */}
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <XCircle className="text-solar-orange" size={24} />
              <h3 className="text-xl font-semibold text-star-white">Cancellation Policy</h3>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-star-white/60 mb-1">Free Cancellation</p>
                <p className="text-star-white">{flightDetails.policies.cancellation.policy}</p>
              </div>
              <div>
                <p className="text-sm text-star-white/60 mb-1">Partial Refund</p>
                <p className="text-star-white">{flightDetails.policies.cancellation.fee}</p>
              </div>
              <div>
                <p className="text-sm text-star-white/60 mb-1">No Refund</p>
                <p className="text-star-white">{flightDetails.policies.cancellation.refund}</p>
              </div>
            </div>
          </Card>
        </div>
      </motion.div>

      {/* Mission Timeline */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <h2 className="text-2xl font-bold text-star-white mb-4">Mission Timeline</h2>
        <Card>
          <div className="space-y-6">
            {flightDetails.timeline.map((phase, index) => (
              <div key={index} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="p-3 rounded-lg bg-cosmic-gradient text-white">
                    {getPhaseIcon(phase.icon)}
                  </div>
                  {index < flightDetails.timeline.length - 1 && (
                    <div className="w-0.5 h-full bg-white/10 my-2" />
                  )}
                </div>
                <div className="flex-1 pb-6">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-star-white">{phase.phase}</h3>
                    <span className="px-2 py-1 bg-white/5 rounded text-xs text-star-white/70 font-mono">
                      {phase.time}
                    </span>
                  </div>
                  <p className="text-sm text-star-white/70">{phase.description}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </motion.div>

      {/* CTA Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="sticky bottom-4 z-10"
      >
        <Card className="bg-space-gray/95 backdrop-blur-lg border-2 border-cosmic-purple">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <p className="text-sm text-star-white/70 mb-1">Total Price</p>
              <p className="text-3xl font-bold text-star-white">
                {formatCurrency(flight.price)}
              </p>
              {isLowSeats && !isSoldOut && (
                <p className="text-sm text-solar-orange font-semibold mt-1">
                  Only {flight.seats_available} seats remaining!
                </p>
              )}
            </div>
            <div className="flex gap-3 w-full md:w-auto">
              <Button
                onClick={handleBookFlight}
                disabled={isSoldOut}
                className="flex-1 md:flex-none md:px-8"
              >
                {isSoldOut ? 'Sold Out' : 'Book This Flight'}
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Modals */}
      <UserIdentification
        isOpen={showUserModal}
        onClose={() => setShowUserModal(false)}
        onSuccess={handleUserIdentified}
      />

      <BookingModal
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        flight={flight}
        onSuccess={handleBookingSuccess}
      />
    </div>
  );
};

// Made with Bob