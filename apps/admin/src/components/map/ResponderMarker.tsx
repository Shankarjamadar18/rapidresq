import { AdvancedMarker, Pin } from "@vis.gl/react-google-maps";
import type { ResponderRecord } from "../../types/responder.types";

interface ResponderMarkerProps {
  responder: ResponderRecord;
  onClick?: () => void;
}

const ResponderMarker = ({
  responder,
  onClick,
}: ResponderMarkerProps) => {
  if (!responder.location) {
    return null;
  }

  const [lng, lat] = responder.location.coordinates;

  return (
    <AdvancedMarker
      position={{
        lat,
        lng,
      }}
      title={`Responder ${responder._id}: ${responder.fullName} | ${responder.availability ?? "unknown"}`}
      onClick={onClick}
    >
      <Pin />
    </AdvancedMarker>
  );
};

export default ResponderMarker;