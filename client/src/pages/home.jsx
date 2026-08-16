import { useNavigate } from "react-router-dom";
import SolarMark from "../components/SolarMark";

function Home() {
    const navigate = useNavigate();
    return (
        <div className="home-page">
            <header className="home-header"><SolarMark /><span className="home-header-note">Solar potential, made clear</span></header>
            <main className="home-main">
                <section className="hero-copy">
                    <p className="eyebrow"><span /> Rooftop solar assessment</p>
                    <h1>See what your roof can <em>power.</em></h1>
                    <p className="hero-description">Turn your rooftop into a clearer energy plan. SolarPI estimates system size, energy generation, savings and payback for your location.</p>
                    <div className="hero-actions"><button className="button button-primary" onClick={() => navigate("/location")}>Start your assessment <span aria-hidden="true">→</span></button><span className="hero-caption">Free estimate · Takes about 2 minutes</span></div>
                </section>
                <section className="hero-visual" aria-label="Solar energy illustration">
                    <div className="sun-glow" /><div className="visual-sun"><span /></div><div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" />
                    <div className="roof-scene"><div className="roof-ridge" /><div className="roof-plane">{[...Array(12)].map((_, index) => <i key={index} />)}</div><div className="roof-wall"><span /><span /><span /></div></div>
                    <div className="energy-badge"><span className="energy-badge-icon">☀</span><div><strong>Solar-ready</strong><small>Assess your potential</small></div></div>
                    <div className="hero-stat stat-one"><strong>12 months</strong><span>Generation profile</span></div><div className="hero-stat stat-two"><strong>100%</strong><span>Backend-powered data</span></div>
                </section>
            </main>
            <section className="home-benefits" aria-label="SolarPI benefits"><div><b>01</b><span><strong>Location-aware</strong>Built around your selected place</span></div><div><b>02</b><span><strong>Practical sizing</strong>Based on your roof and usage</span></div><div><b>03</b><span><strong>Clear outcomes</strong>See savings, coverage and payback</span></div></section>
        </div>
    );
}

export default Home;
