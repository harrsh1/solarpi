import SolarMark from "./SolarMark";

function AppShell({ children, step }) {
    return (
        <div className="app-shell">
            <header className="site-header">
                <SolarMark />
                {step && <div className="flow-status" aria-label={`Step ${step} of 3`}><span className={step >= 1 ? "is-current" : ""}>1</span><i /><span className={step >= 2 ? "is-current" : ""}>2</span><i /><span className={step >= 3 ? "is-current" : ""}>3</span></div>}
                <span className="header-tagline">Rooftop solar assessment</span>
            </header>
            <main>{children}</main>
            <footer className="site-footer"><SolarMark compact /><span>Clearer energy decisions, powered by sunlight.</span></footer>
        </div>
    );
}

export default AppShell;
