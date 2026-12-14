import { useEffect } from 'react';
import {
    MapContainer,
    TileLayer,
    Marker,
    Popup,
    useMap,
    useMapEvents,
} from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L from 'leaflet';
import type { Place } from '../types';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

type PlacesMapProps = {
    places: Place[];
    selectedId: number | null;
    onSelect: (id: number) => void;
    onMapClick: (lat: number, lng: number) => void;
    onBoundsChange: (bounds: L.LatLngBounds) => void;
};

// Drop-shaped marker icons from Leaflet. The selected one is bigger.
const normalIcon = new L.Icon({
    iconUrl: markerIcon,
    iconRetinaUrl: markerIcon2x,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
});
const selectedIcon = new L.Icon({
    iconUrl: markerIcon,
    iconRetinaUrl: markerIcon2x,
    shadowUrl: markerShadow,
    iconSize: [35, 57],
    iconAnchor: [17, 57],
    popupAnchor: [1, -48],
});

// Moves the map to the selected place
const FlyToPlace = ({ place }: { place?: Place }) => {
    const map = useMap();
    useEffect(() => {
        if (place) {
            map.flyTo(
                [place.Latitude, place.Longitude],
                Math.max(map.getZoom(), 15),
            );
        }
    }, [map, place]);
    return null;
};

// Tells the parent where the user clicked on the map
const ClickHandler = ({
    onMapClick,
}: {
    onMapClick: PlacesMapProps['onMapClick'];
}) => {
    useMapEvents({
        click: (e) => onMapClick(e.latlng.lat, e.latlng.lng),
    });
    return null;
};

// Tells the parent which part of the map is visible
const BoundsWatcher = ({
    onBoundsChange,
}: {
    onBoundsChange: PlacesMapProps['onBoundsChange'];
}) => {
    const map = useMapEvents({
        moveend: () => onBoundsChange(map.getBounds()),
    });
    useEffect(() => {
        onBoundsChange(map.getBounds());
    }, [map, onBoundsChange]);
    return null;
};

const PlacesMap = ({
    places,
    selectedId,
    onSelect,
    onMapClick,
    onBoundsChange,
}: PlacesMapProps) => {
    const selectedPlace = places.find((p) => p.ID === selectedId);

    return (
        <MapContainer className="h-100" center={[62.6, 29.76]} zoom={14}>
            <BoundsWatcher onBoundsChange={onBoundsChange} />
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <FlyToPlace place={selectedPlace} />
            <ClickHandler onMapClick={onMapClick} />
            <MarkerClusterGroup>
                {places.map((p) => (
                    <Marker
                        key={p.ID}
                        position={[p.Latitude, p.Longitude]}
                        icon={p.ID === selectedId ? selectedIcon : normalIcon}
                        zIndexOffset={p.ID === selectedId ? 1000 : 0}
                        eventHandlers={{ click: () => onSelect(p.ID) }}
                    >
                        <Popup>{p.Name}</Popup>
                    </Marker>
                ))}
            </MarkerClusterGroup>
        </MapContainer>
    );
};

export default PlacesMap;