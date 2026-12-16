import React, { useState, useEffect, useRef } from "react";
import {
  MapPin,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Building2,
  Home,
  Globe2,
} from "lucide-react";

/**
 * Asynchronous Utility: Look up Indian PIN Code via India Post Public API
 *
 * API Endpoint: https://api.postalpincode.in/pincode/{PIN}
 * Response Structure:
 * [
 *   {
 *     "Message": "Number of pincode found: 1",
 *     "Status": "Success" | "Error",
 *     "PostOffice": [
 *       { "Name": "...", "District": "Mumbai", "State": "Maharashtra", "Country": "India" }
 *     ]
 *   }
 * ]
 *
 * @param {string} pincode - 6-digit numeric PIN code
 * @param {AbortSignal} [signal] - Optional AbortController signal
 * @returns {Promise<{ city: string, state: string, country: string, locality: string }>}
 */
export async function lookupPincode(pincode, signal) {
  const cleanPin = pincode.toString().trim();

  // Strict 6-digit validation (Indian PINs are exactly 6 numeric digits, non-zero starting)
  if (!/^[1-9][0-9]{5}$/.test(cleanPin)) {
    throw new Error("PIN code must be a valid 6-digit number.");
  }

  const response = await fetch(
    `https://api.postalpincode.in/pincode/${cleanPin}`,
    { signal }
  );

  if (!response.ok) {
    throw new Error(`Postal API server responded with status ${response.status}`);
  }

  const data = await response.json();

  // Validate API response array structure
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error("Invalid response received from Postal API service.");
  }

  const result = data[0];

  // The API returns Status: "Success" or Status: "Error"
  if (result.Status !== "Success" || !result.PostOffice || result.PostOffice.length === 0) {
    throw new Error("Invalid PIN code. No location records found.");
  }

  // Extract District (or Division/Block/Name) and State from first office entry
  const office = result.PostOffice[0];
  const city = office.District || office.Division || office.Block || office.Name || "";
  const state = office.State || "";
  const country = office.Country || "India";
  const locality = office.Name || "";

  return {
    city,
    state,
    country,
    locality,
    availableOffices: result.PostOffice.map((po) => po.Name),
  };
}

/**
 * CheckoutAddressForm Component
 * Auto-fetches City, State, and Country upon entering a 6-digit PIN code.
 * Supports manual override, inline loading state, and error handling.
 */
export default function CheckoutAddressForm({
  initialData = {},
  onAddressChange,
  onSubmit,
}) {
  // Form State
  const [formData, setFormData] = useState({
    pincode: initialData.pincode || "",
    addressLine: initialData.addressLine || "",
    landmark: initialData.landmark || "",
    city: initialData.city || "",
    state: initialData.state || "",
    country: initialData.country || "India",
  });

  // UI States
  const [isLoading, setIsLoading] = useState(false);
  const [pincodeError, setPincodeError] = useState(null);
  const [autoFilled, setAutoFilled] = useState(false);
  const [localityList, setLocalityList] = useState([]);

  // Ref to abort ongoing fetch if user types a new digit
  const abortControllerRef = useRef(null);

  // Notify parent component on form data changes
  useEffect(() => {
    if (onAddressChange) {
      onAddressChange(formData);
    }
  }, [formData, onAddressChange]);

  /**
   * Effect: Triggers automatic lookup as soon as exactly 6 digits are typed
   */
  useEffect(() => {
    const pin = formData.pincode.trim();

    // Abort previous in-flight requests
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Reset feedback if PIN length is not 6
    if (pin.length < 6) {
      setPincodeError(null);
      setAutoFilled(false);
      setIsLoading(false);
      return;
    }

    // When exactly 6 digits are entered
    if (pin.length === 6) {
      // Validate Indian PIN format (starts with 1-9)
      if (!/^[1-9][0-9]{5}$/.test(pin)) {
        setPincodeError("Indian PIN codes start with digits 1-9.");
        return;
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsLoading(true);
      setPincodeError(null);
      setAutoFilled(false);

      lookupPincode(pin, controller.signal)
        .then((location) => {
          setFormData((prev) => ({
            ...prev,
            city: location.city,
            state: location.state,
            country: location.country,
          }));
          setLocalityList(location.availableOffices || []);
          setAutoFilled(true);
          setPincodeError(null);
        })
        .catch((err) => {
          if (err.name === "AbortError") return; // Ignored if user kept typing
          console.error("PIN lookup error:", err.message);
          setPincodeError(
            err.message.includes("No location records")
              ? "Invalid PIN code. Please check and try again."
              : "Unable to auto-fill location. Please enter city & state manually."
          );
          setAutoFilled(false);
        })
        .finally(() => {
          setIsLoading(false);
        });
    }

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [formData.pincode]);

  // Handle generic input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    // Strict numerical input filtering for pincode
    if (name === "pincode") {
      const sanitized = value.replace(/\D/g, "").slice(0, 6);
      setFormData((prev) => ({ ...prev, [name]: sanitized }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit(formData);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 transition-all">
      {/* Header */}
      <div className="flex items-center gap-3 pb-5 border-b border-slate-100 mb-6">
        <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center font-bold">
          <MapPin size={22} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Shipping Address
          </h2>
          <p className="text-xs text-slate-500">
            Enter your 6-digit PIN code to automatically detect your City and State
          </p>
        </div>
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-5" noValidate>
        {/* PIN Code Field with Auto-Lookup Indicator */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="pincode"
              className="text-xs font-semibold text-slate-700 tracking-wide uppercase"
            >
              PIN Code <span className="text-orange-500">*</span>
            </label>

            {/* Status indicators */}
            {isLoading && (
              <span className="inline-flex items-center gap-1.5 text-xs text-orange-600 font-medium animate-pulse">
                <Loader2 size={13} className="animate-spin" />
                Detecting location...
              </span>
            )}
            {!isLoading && autoFilled && (
              <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-medium">
                <CheckCircle2 size={13} />
                Location verified
              </span>
            )}
          </div>

          <div className="relative">
            <input
              id="pincode"
              name="pincode"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="e.g. 400001, 110001, 560001"
              value={formData.pincode}
              onChange={handleChange}
              className={`w-full px-4 py-3 rounded-xl border text-sm font-medium transition-all outline-none tracking-widest placeholder:tracking-normal placeholder:text-slate-400 ${
                pincodeError
                  ? "border-red-400 bg-red-50/40 text-red-900 focus:ring-2 focus:ring-red-200"
                  : autoFilled
                  ? "border-emerald-400 bg-emerald-50/30 text-slate-900 focus:ring-2 focus:ring-emerald-200"
                  : "border-slate-200 bg-slate-50/50 text-slate-900 hover:border-slate-300 focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              }`}
            />

            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
              {isLoading ? (
                <Loader2 size={18} className="animate-spin text-orange-500" />
              ) : autoFilled ? (
                <CheckCircle2 size={18} className="text-emerald-500" />
              ) : (
                <MapPin size={18} />
              )}
            </div>
          </div>

          {/* Inline Error Message */}
          {pincodeError && (
            <div className="flex items-center gap-1.5 text-xs text-red-600 font-medium mt-1.5">
              <AlertCircle size={13} />
              <span>{pincodeError}</span>
            </div>
          )}

          {/* Locality Quick Selector (when available) */}
          {localityList.length > 1 && (
            <div className="mt-2 text-xs text-slate-500 flex items-center gap-1.5 flex-wrap">
              <span className="font-medium text-slate-600">Areas detected:</span>
              {localityList.slice(0, 4).map((area, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      landmark: prev.landmark ? `${prev.landmark}, ${area}` : area,
                    }))
                  }
                  className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-orange-50 hover:text-orange-600 transition-colors text-[11px]"
                >
                  +{area}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Address Line 1 */}
        <div>
          <label
            htmlFor="addressLine"
            className="block text-xs font-semibold text-slate-700 tracking-wide uppercase mb-1.5"
          >
            Flat, House No., Building & Street Address{" "}
            <span className="text-orange-500">*</span>
          </label>
          <div className="relative">
            <input
              id="addressLine"
              name="addressLine"
              type="text"
              required
              placeholder="e.g. Flat 402, Sunshine Heights, Linking Road"
              value={formData.addressLine}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 hover:border-slate-300 focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-100 text-sm font-medium transition-all outline-none"
            />
            <Home
              size={17}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
          </div>
        </div>

        {/* Landmark (Optional) */}
        <div>
          <label
            htmlFor="landmark"
            className="block text-xs font-semibold text-slate-700 tracking-wide uppercase mb-1.5"
          >
            Landmark <span className="text-slate-400 font-normal lowercase">(optional)</span>
          </label>
          <div className="relative">
            <input
              id="landmark"
              name="landmark"
              type="text"
              placeholder="e.g. Near Metro Station, Behind City Mall"
              value={formData.landmark}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 hover:border-slate-300 focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-100 text-sm font-medium transition-all outline-none"
            />
            <Building2
              size={17}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
          </div>
        </div>

        {/* City and State Grid (Auto-populated with manual edit allowed) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* City */}
          <div>
            <label
              htmlFor="city"
              className="block text-xs font-semibold text-slate-700 tracking-wide uppercase mb-1.5"
            >
              City / District <span className="text-orange-500">*</span>
            </label>
            <input
              id="city"
              name="city"
              type="text"
              required
              placeholder="City will auto-fill"
              value={formData.city}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 hover:border-slate-300 focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-100 text-sm font-medium transition-all outline-none"
            />
          </div>

          {/* State */}
          <div>
            <label
              htmlFor="state"
              className="block text-xs font-semibold text-slate-700 tracking-wide uppercase mb-1.5"
            >
              State <span className="text-orange-500">*</span>
            </label>
            <input
              id="state"
              name="state"
              type="text"
              required
              placeholder="State will auto-fill"
              value={formData.state}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 hover:border-slate-300 focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-100 text-sm font-medium transition-all outline-none"
            />
          </div>
        </div>

        {/* Country (Default: India) */}
        <div>
          <label
            htmlFor="country"
            className="block text-xs font-semibold text-slate-700 tracking-wide uppercase mb-1.5"
          >
            Country
          </label>
          <div className="relative">
            <input
              id="country"
              name="country"
              type="text"
              value={formData.country}
              onChange={handleChange}
              readOnly
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-100 text-slate-600 text-sm font-medium cursor-not-allowed outline-none"
            />
            <Globe2
              size={17}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
          </div>
        </div>

        {/* Submit Action */}
        <button
          type="submit"
          className="w-full mt-2 py-3.5 px-6 rounded-xl bg-orange-600 hover:bg-orange-700 active:scale-[0.99] text-white font-semibold text-sm shadow-md shadow-orange-500/20 transition-all flex items-center justify-center gap-2"
        >
          <span>Save &amp; Deliver to this Address</span>
        </button>
      </form>
    </div>
  );
}
