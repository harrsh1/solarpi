import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/home";
import Location from "./pages/location";
import Assessment from "./pages/assessment";
import Results from "./pages/results";
import Dashboard from "./pages/dashboard";
import "./App.css";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/location" element={<Location />} />
                <Route path="/assessment" element={<Assessment />} />
                <Route path="/results" element={<Results />} />
                <Route path="/dashboard" element={<Dashboard />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
