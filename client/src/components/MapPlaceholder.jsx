
import React from 'react';

const MapPlaceholder = () => (
    <div className="w-full h-64 bg-slate-100 rounded-xl overflow-hidden relative flex items-center justify-center border border-slate-200">
        <div className="absolute inset-0 opacity-50" style={{
            backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
            backgroundSize: '20px 20px'
        }}></div>
        <div className="relative z-10 text-center">
            <p className="text-slate-500 font-medium">Interactive Map</p>
            <p className="text-slate-400 text-sm">View your complaints on the map</p>
        </div>
        {/* Mock Pins */}
        <div className="absolute top-1/4 left-1/4 w-4 h-4 bg-red-500 rounded-full shadow-lg border-2 border-white"></div>
        <div className="absolute top-1/2 left-1/2 w-4 h-4 bg-blue-500 rounded-full shadow-lg border-2 border-white"></div>
        <div className="absolute bottom-1/3 right-1/4 w-4 h-4 bg-green-500 rounded-full shadow-lg border-2 border-white"></div>
    </div>
);

export default MapPlaceholder;
