import {
  APIProvider,
  Map,
} from "@vis.gl/react-google-maps";

import type { EmergencyRecord } from "../../types/emergency.types";
import type { ResponderRecord } from "../../types/responder.types";

import EmergencyMarker from "./EmergencyMarker";
import ResponderMarker from "./ResponderMarker";

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

interface RapidResQMapProps {
  emergencies?: EmergencyRecord[];
  responders?: ResponderRecord[];
  onSelectEmergency?: (emergency: EmergencyRecord) => void;
  onSelectResponder?: (responder: ResponderRecord) => void;
}

const RapidResQMap = ({
  emergencies = [],
  responders = [],
  onSelectEmergency,
  onSelectResponder,
}: RapidResQMapProps) => {
  if (!API_KEY) {
    return (
      <div>
        Google Maps API key is not configured.
      </div>
    );
  }

  return (
    <APIProvider apiKey={API_KEY}>
      <div
        style={{
          width: "100%",
          height: "500px",
        }}
      >
        <Map
          defaultCenter={{
            lat: 12.9716,
            lng: 77.5946,
          }}
          defaultZoom={12}
          gestureHandling="greedy"
          disableDefaultUI={false}
        >
          {emergencies.map((emergency) => (
            <EmergencyMarker
              key={emergency._id}
              emergency={emergency}
              onClick={() => onSelectEmergency?.(emergency)}
            />
          ))}

          {responders.map((responder) => (
            <ResponderMarker
              key={responder._id}
              responder={responder}
              onClick={() => onSelectResponder?.(responder)}
            />
          ))}
        </Map>
      </div>
    </APIProvider>
  );
};

export default RapidResQMap;