import AppRoutes from "./routes/AppRoutes";
import AuthBootstrap from "./components/common/AuthBootstrap";
import { RealtimeProvider } from "./realtime/RealtimeProvider";
import RealtimeConnectionNotice from "./realtime/RealtimeConnectionNotice";

function App() {
  return (
    <RealtimeProvider>
      <AuthBootstrap />
      <RealtimeConnectionNotice />
      <AppRoutes />
    </RealtimeProvider>
  );
}

export default App;
