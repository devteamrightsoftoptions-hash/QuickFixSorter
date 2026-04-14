import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2, X } from 'lucide-react';

const LocationSearchSelect = ({ onLocationSelect, value = '', placeholder = 'Search location (e.g., Kochi Kaloor)...', required = false }) => {
    const [query, setQuery] = useState(value);
    const [results, setResults] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        if (value && query === '') {
            setQuery(value);
        }
    }, [value]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        let isMounted = true;

        const fetchLocations = async () => {
            if (!query.trim() || query.length < 3) {
                setResults([]);
                return;
            }
            setLoading(true);
            try {
                const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5&addressdetails=1`);
                const data = await response.json();
                if (isMounted) {
                    setResults(data);
                    setIsOpen(true);
                }
            } catch (error) {
                console.error('Error fetching locations:', error);
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        const timerId = setTimeout(() => {
            fetchLocations();
        }, 600); // 600ms debounce

        return () => {
            isMounted = false;
            clearTimeout(timerId);
        };
    }, [query]);

    const handleSelect = (place) => {
        setQuery(place.display_name);
        setIsOpen(false);
        const addressObj = place.address || {};
        const city = addressObj.city || addressObj.town || addressObj.village || addressObj.county || addressObj.state_district || 'Unknown';

        if (onLocationSelect) {
            onLocationSelect({
                latitude: place.lat,
                longitude: place.lon,
                city: city,
                displayName: place.display_name
            });
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <div className="relative">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                    type="text"
                    required={required && !query}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => { if (results.length > 0) setIsOpen(true); }}
                    className="w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 bg-white"
                    placeholder={placeholder}
                    autoComplete="off"
                />
                {query && (
                    <button type="button" onClick={() => { setQuery(''); setResults([]); if (onLocationSelect) onLocationSelect(null); }} className="absolute right-3 top-2.5 p-0.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors">
                        <X className="h-4 w-4" />
                    </button>
                )}
                {loading && (
                    <div className="absolute right-10 top-3">
                        <Loader2 className="h-4 w-4 text-indigo-500 animate-spin" />
                    </div>
                )}
            </div>

            {isOpen && results.length > 0 && (
                <div className="absolute z-50 w-full mt-1.5 bg-white border border-slate-100 rounded-xl shadow-xl shadow-slate-200/50 py-1.5 max-h-[240px] overflow-y-auto">
                    {results.map((place, index) => (
                        <button
                            key={index}
                            type="button"
                            onClick={() => handleSelect(place)}
                            className="w-full px-4 py-2.5 text-left hover:bg-indigo-50/50 flex items-start gap-3 transition-colors group"
                        >
                            <MapPin className="h-4 w-4 text-slate-400 mt-0.5 group-hover:text-indigo-500 flex-shrink-0" />
                            <div className="flex flex-col">
                                <span className="text-sm font-semibold text-slate-700">{place.display_name.split(',')[0]}</span>
                                <span className="text-[11px] font-medium text-slate-500 line-clamp-1">{place.display_name}</span>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default LocationSearchSelect;
