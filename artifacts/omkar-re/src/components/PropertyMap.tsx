import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

interface PropertyMapProps {
  lat: number;
  lng: number;
  title: string;
  approximate?: boolean;
}

export function PropertyMap({ lat, lng, title, approximate = true }: PropertyMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: 15,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    const radius = approximate ? 300 : 0;

    if (approximate) {
      L.circle([lat, lng], {
        radius,
        color: "#b8860b",
        fillColor: "#b8860b",
        fillOpacity: 0.15,
        weight: 2,
      }).addTo(map);
    }

    L.marker([lat, lng])
      .addTo(map)
      .bindPopup(
        `<div style="font-family:serif;font-size:14px;font-weight:600;color:#1a1a1a">${title}</div>
         ${approximate ? '<div style="font-size:11px;color:#666;margin-top:4px">Approximate location</div>' : ""}`,
        { maxWidth: 220 }
      );

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [lat, lng, title, approximate]);

  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.setView([lat, lng], mapRef.current.getZoom());
  }, [lat, lng]);

  return <div ref={containerRef} className="w-full h-full" />;
}
