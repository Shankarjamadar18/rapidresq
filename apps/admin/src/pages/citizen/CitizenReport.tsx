import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { createEmergency } from "../../api/emergency";
import { getApiErrorMessage } from "../../api/error";
import type { EmergencyCategory } from "../../types/emergency.types";

const categories: EmergencyCategory[] = ["medical", "fire", "crime", "accident", "flood", "other"];
function CitizenReport() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<EmergencyCategory>("medical");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [images, setImages] = useState("");
  const [locationMessage, setLocationMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const locate = () => {
    setLocationMessage("");
    if (!navigator.geolocation) { setLocationMessage("Location is unavailable in this browser. Enter coordinates manually."); return; }
    navigator.geolocation.getCurrentPosition((position) => {
      setLatitude(String(position.coords.latitude)); setLongitude(String(position.coords.longitude));
      setLocationMessage("Current location captured. Check the coordinates before submitting.");
    }, () => setLocationMessage("Could not access your location. Check browser permission or enter coordinates manually."), { enableHighAccuracy: true, timeout: 10000 });
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setLoading(true); setError("");
    const lat = Number(latitude); const lng = Number(longitude);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
      setError("Enter a valid latitude (−90 to 90) and longitude (−180 to 180)."); setLoading(false); return;
    }
    try {
      const imageUrls = images.split(/\r?\n/).map((value) => value.trim()).filter(Boolean);
      const response = await createEmergency({ title, description, category, priority: 3, location: { type: "Point", coordinates: [lng, lat] }, ...(imageUrls.length ? { images: imageUrls } : {}) });
      navigate(`/citizen/emergencies/${response.data._id}`, { replace: true, state: { reported: true } });
    } catch (err) { setError(getApiErrorMessage(err, "Unable to submit the emergency. Please try again.")); }
    finally { setLoading(false); }
  };
  return <section className="citizen-page"><h1>Report an emergency</h1><p>Share accurate details and the incident location. Your location is sent only when you submit this report.</p>
    <form className="citizen-form" onSubmit={submit}>
      <label htmlFor="report-title">Short title<input id="report-title" value={title} onChange={(event) => setTitle(event.target.value)} minLength={3} maxLength={120} required /></label>
      <label htmlFor="report-category">Category<select id="report-category" value={category} onChange={(event) => setCategory(event.target.value as EmergencyCategory)}>{categories.map((item) => <option key={item} value={item}>{item[0].toUpperCase() + item.slice(1)}</option>)}</select></label>
      <label htmlFor="report-description">What happened?<textarea id="report-description" value={description} onChange={(event) => setDescription(event.target.value)} minLength={10} required /></label>
      <fieldset><legend>Incident location</legend><button type="button" className="citizen-button" onClick={locate}>Use my current location</button>
        <div className="citizen-coordinates"><label htmlFor="report-latitude">Latitude<input id="report-latitude" type="number" step="any" min="-90" max="90" value={latitude} onChange={(event) => setLatitude(event.target.value)} required /></label>
          <label htmlFor="report-longitude">Longitude<input id="report-longitude" type="number" step="any" min="-180" max="180" value={longitude} onChange={(event) => setLongitude(event.target.value)} required /></label></div>
        {locationMessage && <p className="citizen-message" role="status">{locationMessage}</p>}
      </fieldset>
      <label htmlFor="report-images">Image links (optional, one URL per line)<textarea id="report-images" value={images} onChange={(event) => setImages(event.target.value)} /></label>
      {error && <p className="citizen-error" role="alert">{error}</p>}
      <button className="citizen-button" disabled={loading}>{loading ? "Submitting report…" : "Submit emergency report"}</button>
    </form></section>;
}
export default CitizenReport;
