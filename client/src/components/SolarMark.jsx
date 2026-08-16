import { Link } from "react-router-dom";

function SolarMark({ compact = false }) {
    return (
        <Link className="brand" to="/" aria-label="SolarPI home">
            <span className="brand-mark" aria-hidden="true">
                <svg viewBox="0 0 32 32" fill="none">
                    <path d="M16 2.75v3.6M16 25.65v3.6M6.61 6.61l2.55 2.55M22.84 22.84l2.55 2.55M2.75 16h3.6M25.65 16h3.6M6.61 25.39l2.55-2.55M22.84 9.16l2.55-2.55" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                    <circle cx="16" cy="16" r="6.1" fill="currentColor" />
                </svg>
            </span>
            {!compact && <span>Solar<span>PI</span></span>}
        </Link>
    );
}

export default SolarMark;
