import { AdvancedMarker, Pin } from "@vis.gl/react-google-maps";
import type { EmergencyRecord } from "../../types/emergency.types";

interface EmergencyMarkerProps {
  emergency: EmergencyRecord;
  onClick?: () => void;
}

const EmergencyMarker = ({
  emergency,
  onClick,
}: EmergencyMarkerProps) => {
  const [lng, lat] = emergency.location.coordinates;

  return (
    <AdvancedMarker
      position={{
        lat,
        lng,
      }}
      title={`Emergency ${emergency._id}: ${emergency.title} | ${emergency.category} | priority ${emergency.priority} | ${emergency.status}`}
      onClick={onClick}
    >
      <Pin />
    </AdvancedMarker>
  );
};

export default EmergencyMarker;