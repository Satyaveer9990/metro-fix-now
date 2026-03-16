import { MapPin, ChevronDown } from "lucide-react";
import { useState } from "react";
import { cities } from "@/data/services";
import { useNavigate } from "react-router-dom";
import logo from "@/assets/logo.png";
const Header = () => {
  const [selectedCity, setSelectedCity] = useState(cities[0]);
  const [showCities, setShowCities] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 border-b bg-hero text-hero-foreground">
      <div className="container flex h-14 items-center justify-between">
        <button onClick={() => navigate("/")} className="flex items-center gap-2">
          <img src={logo} alt="FixKaro Logo" className="h-8 w-8 rounded" />
          <span className="text-xl font-bold text-hero-foreground">FixKaro</span>
        </button>

        <div className="relative">
          <button
            onClick={() => setShowCities(!showCities)}
            className="flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-sm font-medium text-hero-foreground backdrop-blur-sm"
          >
            <MapPin className="h-3.5 w-3.5" />
            {selectedCity}
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
          {showCities && (
            <div className="absolute right-0 top-full mt-1 w-44 rounded-lg border bg-card p-1 shadow-lg">
              {cities.map((city) => (
                <button
                  key={city}
                  onClick={() => { setSelectedCity(city); setShowCities(false); }}
                  className={`w-full rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-secondary ${
                    city === selectedCity ? "font-semibold text-foreground" : "text-foreground"
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
