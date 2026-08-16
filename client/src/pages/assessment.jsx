import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import { createSolarAssessment } from "../services/solarApi";

function Assessment() {
    const navigate = useNavigate();
    const location = useLocation().state?.location;
    const [formData, setFormData] = useState({ length: "", width: "", usablePercentage: 80, monthlyConsumption: "", electricityTariff: "" });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    if (!location) return <AppShell><section className="empty-state"><span>⌖</span><h1>Start with a location</h1><p>Your selected city helps us prepare the right solar profile.</p><button className="button button-primary" onClick={() => navigate("/location")}>Select your location</button></section></AppShell>;

    const handleChange = ({ target: { name, value } }) => { setFormData((current) => ({ ...current, [name]: value })); setError(""); };
    const handleSubmit = async (event) => {
        event.preventDefault();
        const values = Object.fromEntries(Object.entries(formData).map(([key, value]) => [key, Number(value)]));
        if (!values.length || !values.width || values.length <= 0 || values.width <= 0 || values.usablePercentage < 1 || values.usablePercentage > 100 || values.monthlyConsumption <= 0 || values.electricityTariff < 0) {
            setError("Enter valid positive values. Usable rooftop area must be between 1% and 100%.");
            return;
        }
        setLoading(true);
        try {
            const response = await createSolarAssessment({ location: { name: location.name, latitude: location.latitude, longitude: location.longitude }, roofArea: values.length * values.width, usablePercentage: values.usablePercentage, monthlyConsumption: values.monthlyConsumption, electricityTariff: values.electricityTariff });
            navigate("/results", { state: response.data });
        } catch (requestError) {
            setError(requestError.response?.data?.message || "We could not calculate your assessment. Check that the SolarPI API is running and try again.");
        } finally { setLoading(false); }
    };
    const area = Number(formData.length) * Number(formData.width);

    return (
        <AppShell step={2}>
            <section className="form-page assessment-page">
                <div className="form-intro"><p className="eyebrow"><span /> Step 2 of 3</p><h1>Tell us about your roof.</h1><p>We’ll send these details to SolarPI’s assessment engine and present the results exactly as calculated.</p><div className="location-chip"><span>⌖</span>{location.name}<button type="button" onClick={() => navigate("/location")}>Change</button></div></div>
                <form className="form-card assessment-form" onSubmit={handleSubmit} noValidate>
                    <div className="form-section"><h2>Rooftop dimensions</h2><p>Measure the longest usable rectangular area on your roof.</p></div>
                    <div className="two-column-fields"><div className="field-group"><label htmlFor="length">Rooftop length <small>metres</small></label><input id="length" type="number" name="length" value={formData.length} onChange={handleChange} placeholder="e.g. 20" min="0.1" step="any" required /></div><div className="field-group"><label htmlFor="width">Rooftop width <small>metres</small></label><input id="width" type="number" name="width" value={formData.width} onChange={handleChange} placeholder="e.g. 12" min="0.1" step="any" required /></div></div>
                    {area > 0 && <p className="area-preview">Measured roof area <strong>{area.toLocaleString("en-IN", { maximumFractionDigits: 1 })} m²</strong></p>}
                    <div className="form-divider" />
                    <div className="form-section"><h2>Energy use</h2><p>Use a recent electricity bill if you have one nearby.</p></div>
                    <div className="field-group"><label htmlFor="usablePercentage">Usable rooftop area <small>percentage</small></label><div className="input-suffix"><input id="usablePercentage" type="number" name="usablePercentage" value={formData.usablePercentage} onChange={handleChange} min="1" max="100" required /><span>%</span></div><small className="field-help">Exclude shaded, obstructed or inaccessible roof space.</small></div>
                    <div className="two-column-fields"><div className="field-group"><label htmlFor="monthlyConsumption">Monthly consumption <small>kWh</small></label><input id="monthlyConsumption" type="number" name="monthlyConsumption" value={formData.monthlyConsumption} onChange={handleChange} placeholder="e.g. 300" min="1" step="any" required /></div><div className="field-group"><label htmlFor="electricityTariff">Electricity tariff <small>₹ / kWh</small></label><div className="input-prefix"><span>₹</span><input id="electricityTariff" type="number" name="electricityTariff" value={formData.electricityTariff} onChange={handleChange} placeholder="e.g. 8" min="0" step="any" required /></div></div></div>
                    {error && <p className="form-alert">{error}</p>}
                    <button className="button button-primary button-full" type="submit" disabled={loading}>{loading ? <><i className="button-spinner" />Calculating your solar potential…</> : <>Calculate solar potential <span aria-hidden="true">→</span></>}</button>
                </form>
            </section>
        </AppShell>
    );
}

export default Assessment;
