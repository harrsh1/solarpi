import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import AppShell from "../components/AppShell";
import { downloadSolarReport } from "../services/pdfReport";
import "./results.css";

const number = (value, options = {}) => Number.isFinite(value) ? value.toLocaleString("en-IN", options) : "—";
const energy = (value) => `${number(value, { maximumFractionDigits: 0 })} kWh`;
const money = (value) => `₹${number(value, { maximumFractionDigits: 0 })}`;

function ResultCard({ label, value, detail, featured }) {
    return <article className={`result-card${featured ? " is-featured" : ""}`}><span>{label}</span><strong>{value}</strong><small>{detail}</small></article>;
}

function Results() {
    const { state } = useLocation();
    const navigate = useNavigate();
    const [isDownloading, setIsDownloading] = useState(false);
    const [downloadError, setDownloadError] = useState("");
    if (!state) return <AppShell><section className="empty-state"><span>☀</span><h1>No assessment yet</h1><p>Complete a quick rooftop assessment to see your solar dashboard.</p><button className="button button-primary" onClick={() => navigate("/location")}>Start an assessment</button></section></AppShell>;

    const { location = {}, roof = {}, system = {}, generation = {}, financial = {}, monthlyProfile = [], annualSelfConsumedEnergy, annualExcessGeneration, annualCoverage } = state;
    const chartData = monthlyProfile.map((month) => ({ name: month.name?.slice(0, 3), generation: month.generation, consumption: month.consumption, savings: month.savings }));
    const handleDownload = async () => {
        try {
            setIsDownloading(true);
            setDownloadError("");
            await downloadSolarReport(state);
        } catch (error) {
            console.error("PDF generation failed:", error);
            setDownloadError("We could not generate the PDF report. Please try again.");
        } finally {
            setIsDownloading(false);
        }
    };

    return (
        <AppShell step={3}>
            <section className="results-page">
                <div className="results-heading"><div><p className="eyebrow"><span /> Your assessment is ready</p><h1>Your solar opportunity.</h1><p>Estimated for <strong>{location.name || "your selected location"}</strong>, using your rooftop and electricity details.</p></div><div className="results-actions"><button className="button button-secondary" onClick={handleDownload} disabled={isDownloading}>{isDownloading ? "Preparing report..." : "Download PDF"} <span aria-hidden="true">↓</span></button><button className="button button-secondary" onClick={() => navigate("/location")}>New assessment <span aria-hidden="true">↗</span></button></div></div>
                {downloadError && <p className="download-error" role="alert">{downloadError}</p>}

                <section className="result-grid" aria-label="Solar assessment summary">
                    <ResultCard featured label="Recommended capacity" value={`${number(system.capacity, { maximumFractionDigits: 2 })} kW`} detail="System size for your roof" />
                    <ResultCard label="Solar panels" value={number(system.panelCount)} detail={`${number(system.panelPower)} W per panel`} />
                    <ResultCard label="Annual generation" value={energy(generation.annual)} detail="Estimated solar production" />
                    <ResultCard label="Annual savings" value={money(financial.annualSavings)} detail="From self-consumed energy" />
                    <ResultCard label="Installation cost" value={money(financial.installationCost)} detail="Estimated system investment" />
                    <ResultCard label="Payback period" value={`${number(financial.paybackPeriod, { maximumFractionDigits: 1 })} years`} detail="Estimated cost recovery" />
                </section>

                <section className="coverage-section">
                    <div className="coverage-copy"><p className="eyebrow"><span /> Energy outcome</p><h2>Make more of the energy you produce.</h2><p>Your assessment separates the solar energy used by your home from generation that may be exported.</p></div>
                    <div className="coverage-metrics"><div><span className="metric-icon">↯</span><span>Self-consumed energy</span><strong>{energy(annualSelfConsumedEnergy)}</strong></div><div><span className="metric-icon excess">↑</span><span>Excess generation</span><strong>{energy(annualExcessGeneration)}</strong></div><div><span className="metric-icon coverage">%</span><span>Annual energy coverage</span><strong>{number(annualCoverage, { maximumFractionDigits: 1 })}%</strong></div></div>
                </section>

                {chartData.length > 0 && <section className="charts-grid">
                    <article className="chart-card"><div className="chart-title"><div><h2>Generation vs consumption</h2><p>Monthly energy profile in kWh</p></div><span className="chart-key"><i /> Solar generation <i /> Consumption</span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{ top: 12, right: 8, bottom: 0, left: -20 }}><defs><linearGradient id="solarFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#f5aa2a" stopOpacity={0.3} /><stop offset="100%" stopColor="#f5aa2a" stopOpacity={0} /></linearGradient></defs><CartesianGrid vertical={false} stroke="#e5ede7" /><XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: "#68766d", fontSize: 12 }} /><YAxis tickLine={false} axisLine={false} tick={{ fill: "#68766d", fontSize: 12 }} /><Tooltip formatter={(value) => [energy(value)]} contentStyle={{ borderRadius: 12, border: "1px solid #dfe9e1", boxShadow: "0 12px 32px rgba(20, 50, 32, .1)" }} /><Area type="monotone" dataKey="consumption" name="Consumption" stroke="#9aaba0" strokeWidth={2} fill="transparent" /><Area type="monotone" dataKey="generation" name="Generation" stroke="#e79615" strokeWidth={2.5} fill="url(#solarFill)" /></AreaChart></ResponsiveContainer></div></article>
                    <article className="chart-card"><div className="chart-title"><div><h2>Monthly savings</h2><p>Estimated savings in Indian rupees</p></div></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} margin={{ top: 12, right: 8, bottom: 0, left: -20 }}><CartesianGrid vertical={false} stroke="#e5ede7" /><XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: "#68766d", fontSize: 12 }} /><YAxis tickLine={false} axisLine={false} tick={{ fill: "#68766d", fontSize: 12 }} /><Tooltip formatter={(value) => [money(value), "Savings"]} cursor={{ fill: "#f0f6f0" }} contentStyle={{ borderRadius: 12, border: "1px solid #dfe9e1", boxShadow: "0 12px 32px rgba(20, 50, 32, .1)" }} /><Bar dataKey="savings" name="Savings" fill="#237a4b" radius={[6, 6, 0, 0]} maxBarSize={32} /></BarChart></ResponsiveContainer></div></article>
                </section>}

                <section className="monthly-section"><div className="monthly-header"><div><h2>Monthly performance</h2><p>Detailed monthly figures returned by the SolarPI assessment engine.</p></div><span>{monthlyProfile.length} months</span></div>{monthlyProfile.length > 0 ? <div className="table-wrapper"><table><thead><tr><th>Month</th><th>Irradiance</th><th>Generation</th><th>Consumption</th><th>Self-consumed</th><th>Excess</th><th>Savings</th></tr></thead><tbody>{monthlyProfile.map((month) => <tr key={month.month ?? month.name}><td><strong>{month.name}</strong><small>{number(month.days)} days</small></td><td>{number(month.averageIrradiance, { maximumFractionDigits: 2 })}<span> kWh/m²/day</span></td><td>{energy(month.generation)}</td><td>{energy(month.consumption)}</td><td>{energy(month.selfConsumedEnergy)}</td><td>{energy(month.excessGeneration)}</td><td className="table-savings">{money(month.savings)}</td></tr>)}</tbody></table></div> : <p className="empty-table">Monthly performance data was not returned for this assessment.</p>}</section>

                <section className="system-note"><span>☀</span><p><strong>System context</strong> Roof area: {number(roof.area, { maximumFractionDigits: 1 })} m² · Usable rooftop area: {number(roof.usablePercentage, { maximumFractionDigits: 0 })}% · Average daily generation: {energy(generation.daily)}</p></section>
            </section>
        </AppShell>
    );
}

export default Results;
