import React, { useEffect, useState } from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

import L from "leaflet";

import osm from "./osm-provider";
import "./BasicMap.css";

import markerIconImg from "../assets/marker.png";

import useGeoLocation from "./useGeoLocation";
import RecenterMap from "./RecenterMap";

import socket from "../socket";

const markerIcon = new L.Icon({
  iconUrl: markerIconImg,
  iconSize: [35, 45],
  iconAnchor: [17, 46],
  popupAnchor: [3, -46],
});

function BasicMap() {
  const location = useGeoLocation();

  const [path, setPath] = useState([]);

  /*
   * ---------------------------------------
   * 1. LOAD HISTORICAL ROUTE
   * ---------------------------------------
   */

  useEffect(() => {
    async function loadRoute() {
      try {
        const response = await fetch(
          "http://localhost:5000/api/routes/user-1"
        );

        if (!response.ok) {
          throw new Error("Failed to fetch route");
        }

        const data = await response.json();

        const coordinates = data.map((point) => [
          Number(point.latitude),
          Number(point.longitude),
        ]);

        setPath(coordinates);

        console.log("Historical route:", coordinates);
      } catch (error) {
        console.error("Error loading route:", error);
      }
    }

    loadRoute();
  }, []);

  /*
   * ---------------------------------------
   * 2. RECEIVE LIVE LOCATION FROM BACKEND
   * ---------------------------------------
   */

  useEffect(() => {
    const handleLocationUpdate = (data) => {
      if (data.userId !== "user-1") {
        return;
      }

      const newPoint = [
        Number(data.latitude),
        Number(data.longitude),
      ];

      setPath((prevPath) => {
        // If no points exist
        if (prevPath.length === 0) {
          return [newPoint];
        }

        const lastPoint =
          prevPath[prevPath.length - 1];

        const last = L.latLng(
          lastPoint[0],
          lastPoint[1]
        );

        const current = L.latLng(
          newPoint[0],
          newPoint[1]
        );

        // Don't add if movement is less than 20 meters
        if (last.distanceTo(current) < 20) {
          return prevPath;
        }

        return [...prevPath, newPoint];
      });
    };

    socket.on(
      "location-update",
      handleLocationUpdate
    );

    return () => {
      socket.off(
        "location-update",
        handleLocationUpdate
      );
    };
  }, []);

  /*
   * ---------------------------------------
   * 3. RENDER MAP
   * ---------------------------------------
   */

  return (
    <MapContainer
      center={[34.0522, -118.2437]}
      zoom={10}
      scrollWheelZoom={true}
      style={{
        height: "100vh",
        width: "100%",
      }}
    >
      <TileLayer
        url={osm.maptiler.url}
        attribution={osm.maptiler.attribution}
      />

      <RecenterMap location={location} />

      {/* Current location */}
      {location.loaded && !location.error && (
        <Marker
          icon={markerIcon}
          position={[
            location.coordinates.lat,
            location.coordinates.lng,
          ]}
        >
          <Popup>
            <strong>
              📍 Current Location
            </strong>

            <br />

            Latitude:{" "}
            {location.coordinates.lat}

            <br />

            Longitude:{" "}
            {location.coordinates.lng}
          </Popup>
        </Marker>
      )}

      {/* Route */}
      {path.length > 1 && (
        <Polyline
          positions={path}
          pathOptions={{
            weight: 5,
          }}
        />
      )}
    </MapContainer>
  );
}

export default BasicMap;