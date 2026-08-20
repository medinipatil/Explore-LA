import { useEffect } from "react";
import { useMap } from "react-leaflet";

function RecenterMap({ location }) {
    const map = useMap();

    useEffect(() => {
        if (location.loaded && !location.error) {
            map.setView(
                [
                    location.coordinates.lat,
                    location.coordinates.lng,
                ],
                map.getZoom(),
                {
                    animate: true,
                }
            );
        }
    }, [location, map]);

    return null;
}

export default RecenterMap;