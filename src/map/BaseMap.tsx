/* =====================================================================
   Shared Leaflet map with OpenStreetMap tiles, plus helpers:
   - AutoResize: fixes the map size when a hidden view becomes visible
   - FitView:    zooms to some points whenever `watchKey` changes
   ===================================================================== */
import { useEffect, useRef, type ReactNode } from 'react';
import L from 'leaflet';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import type { LatLng } from '../store/types';
import { KIGALI_CENTER } from '../data/places';

interface Props {
  center?: LatLng;
  zoom?: number;
  className?: string;
  children?: ReactNode;
  interactive?: boolean;
}

export default function BaseMap({ center = KIGALI_CENTER, zoom = 13, className = '', children, interactive = true }: Props) {
  return (
    <MapContainer
      center={center}
      zoom={zoom}
      className={`isolate h-full w-full ${className}` /* isolate: keeps Leaflet's z-indexes inside the map */}
      zoomControl={interactive}
      dragging={interactive}
      scrollWheelZoom={interactive}
      doubleClickZoom={interactive}
      attributionControl
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        maxZoom={19}
      />
      <AutoResize />
      {children}
    </MapContainer>
  );
}

function AutoResize() {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}

/** Fit the map to `points` when `watchKey` changes (and when a hidden map becomes visible). */
export function FitView({ points, watchKey, maxZoom = 16, padTop = 40 }: { points: LatLng[]; watchKey: string; maxZoom?: number; padTop?: number }) {
  const map = useMap();
  const latest = useRef(points);
  useEffect(() => {
    latest.current = points;
  });

  useEffect(() => {
    const fit = () => {
      const pts = latest.current;
      if (pts.length === 0) return;
      if (pts.length === 1) map.setView(pts[0], Math.min(15, maxZoom));
      else map.fitBounds(L.latLngBounds(pts), { paddingTopLeft: [40, padTop], paddingBottomRight: [40, 40], maxZoom });
    };
    fit();
    const onResize = (e: L.ResizeEvent) => {
      if (e.oldSize.x === 0 || e.oldSize.y === 0) fit();
    };
    map.on('resize', onResize);
    return () => {
      map.off('resize', onResize);
    };
  }, [map, watchKey, maxZoom, padTop]);

  return null;
}
