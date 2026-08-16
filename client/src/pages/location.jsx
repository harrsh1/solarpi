import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";

const popularLocations = [
    { name: "New Delhi", latitude: 28.6139, longitude: 77.209 },
    { name: "Mumbai", latitude: 19.076, longitude: 72.8777 },
    { name: "Bengaluru", latitude: 12.9716, longitude: 77.5946 },
    { name: "Hyderabad", latitude: 17.385, longitude: 78.4867 }
];

function Location() {
    const navigate = useNavigate();
    const [city, setCity] = useState("");
    const [suggestions, setSuggestions] = useState([]);
    const [selectedLocation, setSelectedLocation] = useState(null);
    const [loading, setLoading] = useState(false);
    const [searchError, setSearchError] = useState("");

    useEffect(() => {
        if (city.trim().length < 3 || selectedLocation?.name === city) {
            setSuggestions([]);
            return undefined;
        }
        const controller = new AbortController();
        const timer = setTimeout(async () => {
            try {
                setLoading(true);
                setSearchError("");
                const response = await axios.get("https://photon.komoot.io/api/", { params: { q: city, limit: 5 }, signal: controller.signal });
                setSuggestions(response.data.features || []);
            } catch (error) {
                if (error.code !== "ERR_CANCELED") {
                    setSuggestions([]);
                    setSearchError("We could not find that location. Try a nearby city instead.");
                }
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }, 350);
        return () => { clearTimeout(timer); controller.abort(); };
    }, [city, selectedLocation]);

    const searchLocation = (value) => { setCity(value); setSelectedLocation(null); setSearchError(""); };
    const selectLocation = (place) => {
        const [longitude, latitude] = place.geometry.coordinates;
        const properties = place.properties;
        const name = properties.city || properties.name || properties.town || properties.village || city;
        setSelectedLocation({ name, latitude, longitude });
        setCity(name);
        setSuggestions([]);
    };

    return (
        <AppShell step={1}>
            <section className="form-page location-page">
                <div className="form-intro"><p className="eyebrow"><span /> Step 1 of 3</p><h1>Where is your rooftop?</h1><p>Search for a city and SolarPI will use its location to build your solar profile.</p></div>
                <div className="form-card location-card">
                    <label htmlFor="city">City or locality</label>
                    <div className="location-search-wrap">
                        <span className="field-icon" aria-hidden="true">⌕</span>
                        <input id="city" type="text" autoComplete="off" value={city} onChange={(event) => searchLocation(event.target.value)} placeholder="Search for your city" />
                        {loading && <span className="input-loader" aria-label="Searching" />}
                        {suggestions.length > 0 && <div className="location-suggestions" role="listbox">{suggestions.map((place, index) => {
                            const placeName = place.properties.city || place.properties.name || place.properties.town || place.properties.village;
                            const detail = [place.properties.state, place.properties.country].filter(Boolean).join(", ");
                            return <button type="button" key={`${placeName}-${index}`} onClick={() => selectLocation(place)}><span className="pin" aria-hidden="true">⌖</span><span><strong>{placeName}</strong><small>{detail || "Location result"}</small></span></button>;
                        })}</div>}
                    </div>
                    {searchError && <p className="field-message is-error">{searchError}</p>}
                    {!selectedLocation && !city && <div className="popular-locations"><span>Popular locations</span><div>{popularLocations.map((place) => <button type="button" key={place.name} onClick={() => selectLocation({ geometry: { coordinates: [place.longitude, place.latitude] }, properties: { city: place.name } })}>{place.name}</button>)}</div></div>}
                    {selectedLocation && <div className="selected-location"><span className="selected-check">✓</span><div><strong>{selectedLocation.name}</strong><small>Location selected for your assessment</small></div><button type="button" onClick={() => searchLocation("")}>Change</button></div>}
                    <button className="button button-primary button-full" type="button" disabled={!selectedLocation} onClick={() => navigate("/assessment", { state: { location: selectedLocation } })}>Continue to rooftop details <span aria-hidden="true">→</span></button>
                </div>
            </section>
        </AppShell>
    );
}

export default Location;
