'use client';

import { useEffect, useRef } from 'react';
import type * as Leaflet from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AREA_PIN_ZOOM,
  AREA_PICKER_ZOOM,
  distanceMeters,
  OSM_ATTRIBUTION,
  OSM_TILE_URL,
  type MapPoint,
} from '@/platform/map';

interface AreaMapProps {
  point: MapPoint;
  radiusMeters: number;
  onChange: (point: MapPoint) => void;
}

/** Colours are read from the design tokens, never written in this component. */
function tokenColor(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function AreaMap({ point, radiusMeters, onChange }: AreaMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Leaflet.Map | null>(null);
  const markerRef = useRef<Leaflet.Marker | null>(null);
  const circleRef = useRef<Leaflet.Circle | null>(null);
  const { latitude, longitude } = point;
  const pointRef = useRef(point);
  const radiusRef = useRef(radiusMeters);
  const onChangeRef = useRef(onChange);
  pointRef.current = point;
  radiusRef.current = radiusMeters;
  onChangeRef.current = onChange;

  useEffect(() => {
    let disposed = false;

    // Leaflet touches `window` at import time, so keep it client-only.
    void import('leaflet').then((L) => {
      const container = containerRef.current;
      if (disposed || !container) return;

      const initial = pointRef.current;
      const map = L.map(container, {
        center: [initial.latitude, initial.longitude],
        zoom: AREA_PICKER_ZOOM,
        zoomSnap: 0.25,
      });
      L.tileLayer(OSM_TILE_URL, { attribution: OSM_ATTRIBUTION, maxZoom: 19 }).addTo(map);

      const marker = L.marker([initial.latitude, initial.longitude], {
        draggable: true,
        icon: L.divIcon({ className: 'area-map-pin', iconSize: [20, 20], iconAnchor: [10, 10] }),
      }).addTo(map);

      const color = tokenColor('--map-pin');
      const circle = L.circle([initial.latitude, initial.longitude], {
        radius: radiusRef.current,
        color,
        fillColor: color,
        fillOpacity: 0.2,
        weight: 2,
      }).addTo(map);

      marker.on('dragend', () => {
        const latLng = marker.getLatLng();
        onChangeRef.current({ latitude: latLng.lat, longitude: latLng.lng });
      });

      map.on('click', (event: Leaflet.LeafletMouseEvent) => {
        marker.setLatLng(event.latlng);
        onChangeRef.current({ latitude: event.latlng.lat, longitude: event.latlng.lng });
      });

      mapRef.current = map;
      markerRef.current = marker;
      circleRef.current = circle;
    });

    return () => {
      disposed = true;
      mapRef.current?.remove();
      mapRef.current = null;
      markerRef.current = null;
      circleRef.current = null;
    };
  }, []);

  useEffect(() => {
    markerRef.current?.setLatLng([latitude, longitude]);
    circleRef.current?.setLatLng([latitude, longitude]);

    const map = mapRef.current;
    if (!map) return;

    const center = map.getCenter();
    if (
      distanceMeters({ latitude: center.lat, longitude: center.lng }, { latitude, longitude }) >
      500
    ) {
      map.flyTo([latitude, longitude], AREA_PIN_ZOOM, { duration: 0.8 });
    }
  }, [latitude, longitude]);

  useEffect(() => {
    circleRef.current?.setRadius(radiusMeters);
  }, [radiusMeters]);

  return (
    <div
      ref={containerRef}
      className="bg-map-bg border-map-border h-56 w-full rounded-xl border"
      role="application"
      aria-label="Peta area berjualan. Klik atau geser pin untuk menentukan titik."
    />
  );
}
