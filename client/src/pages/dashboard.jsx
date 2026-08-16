import { useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";

function Dashboard() {
    const navigate = useNavigate();
    return <AppShell><section className="empty-state"><span>☀</span><h1>Your dashboard begins with an assessment.</h1><p>Choose a location and add your rooftop details to generate your live solar dashboard.</p><button className="button button-primary" onClick={() => navigate("/location")}>Start an assessment</button></section></AppShell>;
}

export default Dashboard;
