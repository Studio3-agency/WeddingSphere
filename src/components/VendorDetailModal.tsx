import { useState } from 'react';
import {
  X,
  Heart,
  Scale,
  MessageSquare,
  MapPin,
  Clock,
  Users,
  Check,
  Calendar,
} from 'lucide-react';
import type { Appointment, Vendor } from '../types/wedding';
import { formatCurrency, validateBookingForm } from '../utils/marketplace';
import { EditorialImage } from './EditorialImage';

interface VendorDetailModalProps {
  vendor: Vendor;
  initialTab?: 'overview' | 'book';
  isWishlisted: boolean;
  isComparing: boolean;
  onClose: () => void;
  onToggleWishlist: (vendorId: string) => void;
  onToggleCompare: (vendorId: string) => void;
  onMessageVendor: (vendor: Vendor) => void;
  onCreateAppointment: (appointment: Appointment) => void;
}

export function VendorDetailModal({
  vendor,
  initialTab = 'overview',
  isWishlisted,
  isComparing,
  onClose,
  onToggleWishlist,
  onToggleCompare,
  onMessageVendor,
  onCreateAppointment,
}: VendorDetailModalProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'packages' | 'book'>(initialTab);
  const [activeImage, setActiveImage] = useState(vendor.gallery[0] ?? vendor.image);
  const [selectedPackageId, setSelectedPackageId] = useState(
    vendor.packages[0]?.id ?? ''
  );

  // Booking form state
  const [date, setDate] = useState('2027-02-14');
  const [timeSlot, setTimeSlot] = useState(vendor.availableSlots[0] ?? '');
  const [guestCount, setGuestCount] = useState('140');
  const [coupleName, setCoupleName] = useState('Sora & Liam');
  const [email, setEmail] = useState('sora.liam@example.com');
  const [phone, setPhone] = useState('+855 12 882 409');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedBooking, setSubmittedBooking] = useState<Appointment | null>(null);

  const selectedPackage =
    vendor.packages.find((p) => p.id === selectedPackageId) ?? vendor.packages[0];

  const handleBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateBookingForm({
      date,
      timeSlot,
      guestCount,
      coupleName,
      email,
      phone,
    });
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const newApt: Appointment = {
      id: `apt-${Date.now()}`,
      vendorId: vendor.id,
      vendorName: vendor.name,
      vendorCategory: vendor.category,
      packageName: selectedPackage?.name ?? 'Consultation',
      estimatedPrice: selectedPackage?.price ?? vendor.startingPrice,
      date,
      timeSlot,
      guestCount: Number(guestCount),
      coupleName: coupleName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      notes: notes.trim(),
      status: 'pending',
      createdAt: new Date().toISOString().slice(0, 10),
    };

    onCreateAppointment(newApt);
    setSubmittedBooking(newApt);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vendor-modal-heading"
      onClick={onClose}
    >
      <div
        className="grid max-h-[92vh] w-full max-w-[1120px] grid-cols-1 overflow-y-auto bg-alabaster shadow-2xl lg:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: Sticky Gallery */}
        <div className="bg-pearl p-5 lg:sticky lg:top-0 lg:col-span-6 lg:self-start lg:p-8">
          <EditorialImage
            src={activeImage}
            alt={`${vendor.name} gallery view`}
            objectPosition={vendor.imagePosition}
            containerClassName="aspect-[4/3] w-full"
          />

          <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
            {vendor.gallery.map((img, i) => (
              <button
                key={`${img}-${i}`}
                type="button"
                onClick={() => setActiveImage(img)}
                aria-label={`View gallery photo ${i + 1}`}
                className={`h-16 w-20 shrink-0 cursor-pointer overflow-hidden border transition-colors ${
                  activeImage === img ? 'border-obsidian' : 'border-transparent opacity-65 hover:opacity-100'
                }`}
              >
                <img
                  src={img}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-3 gap-4 border-t border-stone-line pt-5 text-xs">
            <div>
              <p className="text-slate-muted">Rating</p>
              <p className="mt-1 font-semibold text-obsidian tabular-nums">
                {vendor.rating.toFixed(1)} ({vendor.reviewCount})
              </p>
            </div>
            <div>
              <p className="text-slate-muted">Capacity</p>
              <p className="mt-1 font-semibold text-obsidian tabular-nums">
                {vendor.capacityMin}–{vendor.capacityMax}
              </p>
            </div>
            <div>
              <p className="text-slate-muted">Response</p>
              <p className="mt-1 font-semibold text-obsidian">{vendor.responseTime}</p>
            </div>
          </div>
        </div>

        {/* Right: Details, Packages & Appointment Booking */}
        <div className="flex flex-col p-6 lg:col-span-6 lg:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-slate-muted">
                {vendor.category}
                <span aria-hidden="true" className="mx-1.5">·</span>
                {vendor.area}, {vendor.city}
              </p>
              <h2
                id="vendor-modal-heading"
                className="mt-1 font-serif text-3xl font-medium text-obsidian sm:text-4xl"
              >
                {vendor.name}
              </h2>
              <p className="mt-1 text-xs text-slate-muted">
                Independent seller storefront · Operated by <span className="font-medium text-charcoal">{vendor.ownerName}</span>
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close vendor profile"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-stone-line text-obsidian transition-colors hover:border-obsidian"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Action Toolbar */}
          <div className="mt-5 flex flex-wrap items-center gap-2 border-b border-stone-line pb-5">
            <button
              type="button"
              onClick={() => onToggleWishlist(vendor.id)}
              className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors ${
                isWishlisted
                  ? 'border-champagne-deep bg-champagne-soft text-champagne-deep'
                  : 'border-stone-line text-obsidian hover:border-obsidian'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
              <span>{isWishlisted ? 'Saved' : 'Save'}</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleCompare(vendor.id)}
              className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors ${
                isComparing
                  ? 'border-obsidian bg-obsidian text-alabaster'
                  : 'border-stone-line text-obsidian hover:border-obsidian'
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
              <span>{isComparing ? 'In Compare' : 'Compare'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onMessageVendor(vendor);
              }}
              className="flex cursor-pointer items-center gap-1.5 rounded-full border border-stone-line px-3.5 py-2 text-xs font-medium text-obsidian transition-colors hover:border-obsidian"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Message</span>
            </button>
          </div>

          {/* Tabs */}
          <div className="mt-5 flex items-center gap-6 border-b border-stone-line text-xs font-semibold">
            {(
              [
                { id: 'overview', label: 'Overview' },
                { id: 'packages', label: 'Pricing & Packages' },
                { id: 'book', label: 'Book Appointment' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setSubmittedBooking(null);
                }}
                className={`relative cursor-pointer whitespace-nowrap pb-3 transition-colors ${
                  activeTab === tab.id ? 'text-obsidian' : 'text-slate-muted hover:text-obsidian'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-champagne-deep" />
                )}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="mt-6 flex-1">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <p className="text-sm leading-relaxed text-charcoal">{vendor.story}</p>

                {vendor.hasSpecialOffer && vendor.offerLabel && (
                  <div className="border border-champagne/60 bg-champagne-soft/60 px-4 py-3 text-xs text-charcoal">
                    <span className="font-semibold text-champagne-deep">Seasonal Privilege: </span>
                    {vendor.offerLabel}
                  </div>
                )}

                <div className="space-y-2.5 text-xs text-slate-muted">
                  <p className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-obsidian" />
                    <span>{vendor.address}, {vendor.area}, {vendor.city}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Users className="h-3.5 w-3.5 shrink-0 text-obsidian" />
                    <span className="tabular-nums">
                      Accommodates {vendor.capacityMin} to {vendor.capacityMax} guests
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-obsidian" />
                    <span>Average response: {vendor.responseTime} · Director: {vendor.ownerName}</span>
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold tracking-[0.08em] text-obsidian">
                    Themes
                  </p>
                  <p className="mt-1.5 text-xs text-slate-muted">{vendor.themes.join(' · ')}</p>
                </div>

                <div>
                  <p className="text-xs font-semibold tracking-[0.08em] text-obsidian">
                    Included with Booking
                  </p>
                  <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {vendor.inclusions.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs text-charcoal">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-champagne-deep" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-between border-t border-stone-line pt-5">
                  <div>
                    <p className="text-xs text-slate-muted">Starting from</p>
                    <p className="text-xl font-bold text-obsidian tabular-nums">
                      {formatCurrency(vendor.startingPrice)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('book')}
                    className="flex cursor-pointer items-center gap-2 rounded-full bg-obsidian px-6 py-3 text-xs font-semibold text-alabaster transition-colors hover:bg-champagne-deep"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Book appointment</span>
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'packages' && (
              <div className="space-y-4">
                {vendor.packages.map((pkg) => {
                  const chosen = selectedPackage?.id === pkg.id;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setSelectedPackageId(pkg.id)}
                      className={`block w-full cursor-pointer border p-5 text-left transition-colors ${
                        chosen
                          ? 'border-obsidian bg-pearl'
                          : 'border-stone-line bg-alabaster hover:border-obsidian/40'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-4">
                        <p className="font-serif text-2xl font-medium text-obsidian">{pkg.name}</p>
                        <p className="text-base font-bold text-obsidian tabular-nums">
                          {formatCurrency(pkg.price)}
                        </p>
                      </div>
                      <p className="mt-1 text-xs text-slate-muted">{pkg.summary}</p>
                      <ul className="mt-3 space-y-1.5">
                        {pkg.deliverables.map((d) => (
                          <li key={d} className="flex items-center gap-2 text-xs text-charcoal">
                            <Check className="h-3.5 w-3.5 shrink-0 text-champagne-deep" />
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setActiveTab('book')}
                  className="mt-2 w-full cursor-pointer rounded-full bg-obsidian px-6 py-3 text-xs font-semibold text-alabaster transition-colors hover:bg-champagne-deep"
                >
                  Continue with {selectedPackage?.name ?? 'selected'} package
                </button>
              </div>
            )}

            {activeTab === 'book' && (
              <div>
                {submittedBooking ? (
                  <div className="border border-stone-line bg-pearl p-6 text-center">
                    <Check className="mx-auto h-7 w-7 text-champagne-deep" />
                    <h3 className="mt-3 font-serif text-3xl font-medium text-obsidian">
                      Appointment Requested
                    </h3>
                    <p className="mt-2 text-sm text-slate-muted">
                      Your request with {submittedBooking.vendorName} ({submittedBooking.packageName})
                      for <strong className="text-obsidian">{submittedBooking.date}</strong> at{' '}
                      <strong className="text-obsidian">{submittedBooking.timeSlot}</strong> is now saved
                      in your Account under Appointments.
                    </p>
                    <p className="mt-3 text-xs text-slate-muted tabular-nums">
                      Estimated package: {formatCurrency(submittedBooking.estimatedPrice)} ·{' '}
                      {submittedBooking.guestCount} guests
                    </p>
                    <button
                      type="button"
                      onClick={onClose}
                      className="mt-6 cursor-pointer rounded-full bg-obsidian px-6 py-2.5 text-xs font-semibold text-alabaster"
                    >
                      Done
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleBookSubmit} className="space-y-4" noValidate>
                    {vendor.packages.length > 0 && (
                      <div>
                        <label htmlFor="booking-package" className="block text-xs font-semibold text-obsidian">
                          Package Selection
                        </label>
                        <select
                          id="booking-package"
                          value={selectedPackage?.id ?? ''}
                          onChange={(e) => setSelectedPackageId(e.target.value)}
                          className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian focus:border-obsidian focus:outline-none"
                        >
                          {vendor.packages.map((pkg) => (
                            <option key={pkg.id} value={pkg.id}>
                              {pkg.name} — {formatCurrency(pkg.price)}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="booking-date" className="block text-xs font-semibold text-obsidian">
                          Preferred Date
                        </label>
                        <input
                          id="booking-date"
                          type="date"
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                          className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian focus:border-obsidian focus:outline-none"
                        />
                        {errors.date && (
                          <p className="mt-1 text-xs text-red-700">{errors.date}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="booking-guests" className="block text-xs font-semibold text-obsidian">
                          Estimated Guests
                        </label>
                        <input
                          id="booking-guests"
                          type="number"
                          min={10}
                          max={2000}
                          value={guestCount}
                          onChange={(e) => setGuestCount(e.target.value)}
                          className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian tabular-nums focus:border-obsidian focus:outline-none"
                        />
                        {errors.guestCount && (
                          <p className="mt-1 text-xs text-red-700">{errors.guestCount}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-obsidian">Available Time Slots</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {vendor.availableSlots.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setTimeSlot(slot)}
                            className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                              timeSlot === slot
                                ? 'border-obsidian bg-obsidian text-alabaster'
                                : 'border-stone-line bg-pearl text-obsidian hover:border-obsidian'
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                      {errors.timeSlot && (
                        <p className="mt-1 text-xs text-red-700">{errors.timeSlot}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="booking-couple" className="block text-xs font-semibold text-obsidian">
                        Couple / Contact Name
                      </label>
                      <input
                        id="booking-couple"
                        type="text"
                        value={coupleName}
                        onChange={(e) => setCoupleName(e.target.value)}
                        className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian focus:border-obsidian focus:outline-none"
                      />
                      {errors.coupleName && (
                        <p className="mt-1 text-xs text-red-700">{errors.coupleName}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="booking-email" className="block text-xs font-semibold text-obsidian">
                          Email Address
                        </label>
                        <input
                          id="booking-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian focus:border-obsidian focus:outline-none"
                        />
                        {errors.email && (
                          <p className="mt-1 text-xs text-red-700">{errors.email}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="booking-phone" className="block text-xs font-semibold text-obsidian">
                          Phone Number
                        </label>
                        <input
                          id="booking-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian focus:border-obsidian focus:outline-none"
                        />
                        {errors.phone && (
                          <p className="mt-1 text-xs text-red-700">{errors.phone}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="booking-notes" className="block text-xs font-semibold text-obsidian">
                        Notes (Optional)
                      </label>
                      <textarea
                        id="booking-notes"
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Share preferred aesthetics, dietary notes, or questions..."
                        className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2 text-sm text-obsidian focus:border-obsidian focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full cursor-pointer rounded-full bg-obsidian px-6 py-3 text-xs font-semibold tracking-[0.04em] text-alabaster transition-colors hover:bg-champagne-deep"
                    >
                      Confirm Appointment Request
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
