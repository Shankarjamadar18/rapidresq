import { useState } from "react";
import { useAuthStore } from "../../store/auth.store";
import { useResponderProfile } from "../../hooks/useResponderProfile";
import { updateResponderLocation } from "../../api/responder";

function ResponderProfile() {
  const user = useAuthStore((state) => state.user);
  const { profile, loading, error } = useResponderProfile();
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const updateLocation = async () => {
    if (!user || updating) return;
    setUpdating(true);
    setMessage("");
    setErrorMessage("");

    if (!navigator.geolocation) {
      setErrorMessage("Geolocation is not supported by this browser.");
      setUpdating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          await updateResponderLocation(user.id, {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          setMessage("Location updated successfully.");
        } catch (cause) {
          setErrorMessage(cause instanceof Error ? cause.message : "Could not update location.");
        } finally {
          setUpdating(false);
        }
      },
      (geoError) => {
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setErrorMessage("Location permission was denied.");
        } else if (geoError.code === geoError.POSITION_UNAVAILABLE) {
          setErrorMessage("Location is unavailable.");
        } else if (geoError.code === geoError.TIMEOUT) {
          setErrorMessage("Location request timed out.");
        } else {
          setErrorMessage("Could not obtain location.");
        }
        setUpdating(false);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  };

  const lastLocation = profile?.location?.coordinates;

  return (
    <section className="responder-page">
      <header className="responder-page-heading">
        <div>
          <h2>Profile</h2>
          <p>Your responder account information.</p>
        </div>
      </header>
      {loading ? (
        <p role="status">Loading your profile…</p>
      ) : error ? (
        <p role="alert" className="responder-error">{error}</p>
      ) : (
        <dl className="responder-panel responder-profile">
          <div><dt>Name</dt><dd>{user?.fullName}</dd></div>
          <div><dt>Email</dt><dd>{user?.email}</dd></div>
          <div><dt>Phone</dt><dd>{user?.phone || "Not provided"}</dd></div>
          <div><dt>Availability</dt><dd>{profile?.availability ?? "Unknown"}</dd></div>
          <div><dt>Account status</dt><dd>{user?.isActive ? "Active" : "Inactive"}</dd></div>
          <div>
            <dt>Saved location</dt>
            <dd>
              {lastLocation && lastLocation[0] !== 0 && lastLocation[1] !== 0
                ? `${lastLocation[1]}, ${lastLocation[0]}`
                : "Not available"}
            </dd>
          </div>
        </dl>
      )}
      <div className="responder-actions">
        <button type="button" onClick={updateLocation} disabled={updating}>
          {updating ? "Updating location..." : "Update My Location"}
        </button>
        {message && <p role="status">{message}</p>}
        {errorMessage && <p role="alert" className="responder-error">{errorMessage}</p>}
      </div>
    </section>
  );
}

export default ResponderProfile;
