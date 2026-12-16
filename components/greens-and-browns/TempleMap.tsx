"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";

export interface CollectionPoint {
  id: string;
  name: string;
  area: string;
  address?: string;
  latitude: number;
  longitude: number;
  image_url?: string;
  daily_flower_kg?: number;
  collection_frequency?: string;
  sort_order?: number;
  is_active?: boolean;
}

interface TempleMapProps {
  points: CollectionPoint[];
}

export default function TempleMap({ points }: TempleMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<{ [key: string]: any }>({});
  const [activeArea, setActiveArea] = useState<string>("All");
  const [selectedPoint, setSelectedPoint] = useState<CollectionPoint | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Extract unique areas
  const areas = ["All", ...Array.from(new Set(points.map((p) => p.area || "Malleshwaram")))];

  // Filtered points
  const filteredPoints = activeArea === "All" 
    ? points 
    : points.filter((p) => (p.area || "Malleshwaram") === activeArea);

  useEffect(() => {
    if (!isClient) return;

    let isMounted = true;

    async function initMap() {
      if (typeof window === "undefined" || !mapContainerRef.current) return;

      // Dynamically load Leaflet safely
      const leafletModule = await import("leaflet");
      const L = (leafletModule as any).default || leafletModule;

      if (!isMounted || !mapContainerRef.current) return;

      // Inject Leaflet CSS if not already injected
      if (!document.getElementById("leaflet-css")) {
        const link = document.createElement("link");
        link.id = "leaflet-css";
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(link);
      }

      // Cleanup existing instance
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      // Default center: Malleshwaram Bengaluru coordinates
      const defaultLat = filteredPoints[0]?.latitude || 13.0033;
      const defaultLng = filteredPoints[0]?.longitude || 77.5694;

      const map = L.map(mapContainerRef.current, {
        center: [defaultLat, defaultLng],
        zoom: 15,
        zoomControl: false, // Disabling top-left to place cleanly at bottom-right
        scrollWheelZoom: false,
      });

      mapInstanceRef.current = map;

      // Add zoom control at bottom-right so it never clashes with top badges or popups
      L.control.zoom({ position: "bottomright" }).addTo(map);

      // OpenStreetMap Tiles with Dark Mode class (NO API key, NO watermark, 100% free forever)
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>',
        subdomains: ["a", "b", "c"],
        maxZoom: 19,
        className: "osm-dark-tiles",
      }).addTo(map);

      // Custom Gold Pin Marker
      const createGoldIcon = (isSelected: boolean) =>
        L.divIcon({
          className: "custom-temple-marker",
          html: `
            <div style="
              position: relative;
              width: ${isSelected ? "38px" : "32px"};
              height: ${isSelected ? "38px" : "32px"};
              background: #FFB300;
              border-radius: 50% 50% 50% 0;
              transform: rotate(-45deg);
              display: flex;
              align-items: center;
              justify-content: center;
              box-shadow: 0 0 16px rgba(255,179,0, ${isSelected ? "0.95" : "0.65"});
              border: 2px solid #FFFFFF;
              transition: all 0.3s ease;
            ">
              <span style="
                transform: rotate(45deg);
                font-size: ${isSelected ? "16px" : "13px"};
                color: #000;
                font-weight: 900;
              ">🌸</span>
            </div>
          `,
          iconSize: [isSelected ? 38 : 32, isSelected ? 38 : 32],
          iconAnchor: [isSelected ? 19 : 16, isSelected ? 38 : 32],
          popupAnchor: [0, isSelected ? -38 : -32],
        });

      // Clear marker refs
      markersRef.current = {};

      const bounds = L.latLngBounds([]);

      filteredPoints.forEach((point) => {
        if (!point.latitude || !point.longitude) return;

        const marker = L.marker([Number(point.latitude), Number(point.longitude)], {
          icon: createGoldIcon(false),
          title: point.name,
        }).addTo(map);

        bounds.extend([Number(point.latitude), Number(point.longitude)]);

        // Custom Popup Content with Captured Photo
        const popupHtml = `
          <div style="
            font-family: inherit;
            background: #141414;
            color: #fff;
            padding: 12px;
            border-radius: 16px;
            border: 1px solid rgba(255,255,255,0.15);
            max-width: 260px;
            box-shadow: 0 20px 25px -5px rgba(0,0,0,0.8);
          ">
            ${
              point.image_url
                ? `<div style="
                    width: 100%;
                    aspect-ratio: 16/10;
                    border-radius: 12px;
                    overflow: hidden;
                    margin-bottom: 8px;
                    background: #27272a;
                  ">
                    <img src="${point.image_url}" alt="${point.name}" style="width: 100%; height: 100%; object-fit: cover;" />
                  </div>`
                : ""
            }
            <div style="display: inline-block; background: rgba(255,179,0,0.15); color: #FFB300; font-size: 9px; font-weight: 800; text-transform: uppercase; padding: 2px 8px; border-radius: 9999px; margin-bottom: 4px; border: 1px solid rgba(255,179,0,0.3);">
              ${point.area || "Malleshwaram"}
            </div>
            <h4 style="margin: 0; font-size: 13px; font-weight: 800; color: #ffffff; line-height: 1.3;">
              ${point.name}
            </h4>
            ${
              point.address
                ? `<p style="margin: 4px 0 0 0; font-size: 11px; color: #a1a1aa; line-height: 1.4;">
                    ${point.address}
                  </p>`
                : ""
            }
            ${
              point.daily_flower_kg
                ? `<div style="margin-top: 8px; padding-top: 6px; border-top: 1px solid rgba(255,255,255,0.1); font-size: 11px; color: #FFB300; font-weight: 700;">
                    Daily Collection: ~${point.daily_flower_kg} KG / Day
                  </div>`
                : ""
            }
            <a 
              href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                point.name + " " + (point.address || "")
              )}" 
              target="_blank" 
              rel="noopener noreferrer"
              style="
                display: inline-flex;
                align-items: center;
                gap: 4px;
                margin-top: 8px;
                font-size: 11px;
                color: #FFB300;
                text-decoration: none;
                font-weight: 700;
              "
            >
              Get Directions &rarr;
            </a>
          </div>
        `;

        marker.bindPopup(popupHtml, {
          className: "custom-leaflet-popup",
          closeButton: false,
          offset: [0, -10],
        });

        // Hover & Click triggers
        marker.on("mouseover", function () {
          this.openPopup();
        });

        marker.on("click", function () {
          setSelectedPoint(point);
          this.openPopup();
          map.setView([Number(point.latitude), Number(point.longitude)], 16, {
            animate: true,
          });
        });

        markersRef.current[point.id] = marker;
      });

      // Fit bounds if we have points
      if (filteredPoints.length > 1 && bounds.isValid()) {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
      } else if (filteredPoints.length === 1) {
        map.setView(
          [Number(filteredPoints[0].latitude), Number(filteredPoints[0].longitude)],
          15
        );
      }
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [filteredPoints, activeArea, isClient]);

  // Center on temple when clicked from sidebar list
  const handleSelectTemple = (point: CollectionPoint) => {
    setSelectedPoint(point);
    const marker = markersRef.current[point.id];
    if (marker && mapInstanceRef.current) {
      mapInstanceRef.current.setView(
        [Number(point.latitude), Number(point.longitude)],
        16,
        { animate: true }
      );
      marker.openPopup();
    }
  };

  const totalKg = points.reduce((sum, p) => sum + (Number(p.daily_flower_kg) || 0), 0);

  return (
    <div className="w-full space-y-6">
      <style jsx global>{`
        /* Dark Theme filter for OpenStreetMap: pure dark aesthetic with no API keys */
        .osm-dark-tiles {
          filter: brightness(0.6) invert(1) contrast(3) hue-rotate(200deg) saturate(0.3) brightness(0.7) !important;
        }
        .custom-leaflet-popup .leaflet-popup-content-wrapper {
          background: transparent !important;
          padding: 0 !important;
          box-shadow: none !important;
          border-radius: 16px !important;
        }
        .custom-leaflet-popup .leaflet-popup-tip {
          background: #141414 !important;
          border: 1px solid rgba(255, 255, 255, 0.15) !important;
        }
        .custom-leaflet-popup .leaflet-popup-content {
          margin: 0 !important;
          line-height: inherit !important;
        }
        /* Style bottom-right zoom buttons to match dark UI */
        .leaflet-control-zoom a {
          background-color: #141414 !important;
          color: #FFB300 !important;
          border-color: rgba(255, 255, 255, 0.15) !important;
        }
        .leaflet-control-zoom a:hover {
          background-color: #27272a !important;
          color: #FFFFFF !important;
        }
        .leaflet-control-attribution {
          background: rgba(0, 0, 0, 0.7) !important;
          color: #71717a !important;
          font-size: 9px !important;
        }
        .leaflet-control-attribution a {
          color: #a1a1aa !important;
        }
      `}</style>

      {/* Header bar with Live Collection Stats & Area Filter */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#141414] border border-gray-900 p-4 md:p-6 rounded-3xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-[#FFB300]/10 rounded-lg text-[#FFB300]">
              <MapPin className="w-4 h-4" />
            </span>
            <span className="text-xs uppercase font-extrabold tracking-wider text-[#FFB300]">
              Interactive Collection Network
            </span>
          </div>
          <p className="text-xs text-gray-400">
            Hover or click any temple pin to see captured collection photos, address, and live weights.
          </p>
        </div>

        {/* Live Metrics */}
        <div className="flex items-center gap-3">
          <div className="bg-black/60 border border-gray-800 px-3.5 py-2 rounded-2xl text-center">
            <div className="text-[10px] text-gray-400 font-bold uppercase">Temples</div>
            <div className="text-sm font-black text-[#FFB300] font-mono">{points.length}</div>
          </div>
          {totalKg > 0 && (
            <div className="bg-black/60 border border-gray-800 px-3.5 py-2 rounded-2xl text-center">
              <div className="text-[10px] text-gray-400 font-bold uppercase">Daily Intake</div>
              <div className="text-sm font-black text-emerald-400 font-mono">~{totalKg} KG</div>
            </div>
          )}
        </div>
      </div>

      {/* Area Filter Tabs (Malleshwaram, etc.) */}
      {areas.length > 2 && (
        <div className="flex flex-wrap gap-2">
          {areas.map((area) => (
            <button
              key={area}
              onClick={() => setActiveArea(area)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeArea === area
                  ? "bg-[#FFB300] text-black shadow-lg shadow-[#FFB300]/20"
                  : "bg-[#141414] border border-gray-800 text-gray-400 hover:text-white"
              }`}
            >
              {area === "All" ? `All Bengaluru Areas (${points.length})` : `${area} (${points.filter(p => p.area === area).length})`}
            </button>
          ))}
        </div>
      )}

      {/* Main Map & Interactive Sidebar Layout */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Map Container */}
        <div className="lg:col-span-8 bg-[#141414] border border-gray-800 rounded-3xl overflow-hidden relative shadow-2xl h-[420px] md:h-[500px]">
          <div ref={mapContainerRef} className="w-full h-full z-10" />

          {/* Map Overlay Badge positioned in top-left with no collision */}
          <div className="absolute top-4 left-4 z-[400] bg-black/85 backdrop-blur-md border border-white/10 px-3.5 py-1.5 rounded-xl flex items-center gap-2 pointer-events-none shadow-lg">
            <span className="w-2 h-2 rounded-full bg-[#FFB300] animate-pulse" />
            <span className="text-[11px] font-extrabold text-white tracking-wide">
              {activeArea === "All" ? "Bengaluru Collection Points" : `${activeArea} Sector`}
            </span>
          </div>
        </div>

        {/* Sidebar list of Temples */}
        <div className="lg:col-span-4 space-y-3 max-h-[500px] overflow-y-auto pr-1 custom-scrollbar">
          {filteredPoints.map((point) => (
            <div
              key={point.id}
              onClick={() => handleSelectTemple(point)}
              className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex gap-3 items-center group ${
                selectedPoint?.id === point.id
                  ? "bg-[#FFB300]/10 border-[#FFB300]"
                  : "bg-[#141414] border-gray-900 hover:border-gray-800 hover:bg-white/[0.02]"
              }`}
            >
              {/* Photo or Icon */}
              <div className="w-14 h-14 rounded-xl overflow-hidden bg-zinc-900 shrink-0 border border-gray-800">
                {point.image_url ? (
                  <img
                    src={point.image_url}
                    alt={point.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#FFB300]/40">
                    <MapPin className="w-6 h-6" />
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0 space-y-0.5">
                <span className="text-[9px] uppercase font-extrabold text-[#FFB300] bg-[#FFB300]/10 px-2 py-0.5 rounded-full border border-[#FFB300]/20">
                  {point.area || "Malleshwaram"}
                </span>
                <h4 className="text-xs font-bold text-white truncate group-hover:text-[#FFB300] transition-colors mt-1">
                  {point.name}
                </h4>
                {point.address && (
                  <p className="text-[11px] text-gray-400 truncate leading-tight">
                    {point.address}
                  </p>
                )}
                {point.daily_flower_kg ? (
                  <p className="text-[10px] text-emerald-400 font-mono font-bold">
                    ~{point.daily_flower_kg} KG / Day
                  </p>
                ) : null}
              </div>
            </div>
          ))}

          {filteredPoints.length === 0 && (
            <div className="p-8 text-center bg-[#141414] border border-gray-900 rounded-2xl text-xs text-gray-500">
              No collection points added for this area yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}