import { useState, useEffect } from "react";
import socket from "../socket";

function useGeoLocation() {
    const [location, setLocation] = useState({
        loaded: false,
        coordinates: {
            lat: null,
            lng: null,
        },
        error: null,
    });

    useEffect(() => {
        if (!("geolocation" in navigator)) {
            setLocation({
                loaded: true,
                coordinates: {
                    lat: null,
                    lng: null,
                },
                error: {
                    code: 0,
                    message: "Geolocation not supported",
                },
            });

            return;
        }

        const watchId = navigator.geolocation.watchPosition(
            (position) => {
                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;
                setLocation({
                    loaded: true,
                    coordinates: {
                        lat: latitude,
                        lng: longitude,
                    },
                    error: null,
                });
                socket.emit("location-update", {
                    userId: "user-1",
                    latitude,
                    longitude,
                });
            },
            (error) => {
                console.error("Error getting geolocation:", error);
                setLocation((prev) => ({
                    ...prev,
                    loaded: true,
                    error,
                }));
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
            }
        );

        return () => navigator.geolocation.clearWatch(watchId);
    }, []);

    return location;
}

export default useGeoLocation;