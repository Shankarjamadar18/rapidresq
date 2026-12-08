export interface NavItem {
  label: string;
  path: string;
}

export const navigationItems: NavItem[] = [
  {
    label: "Dashboard",
    path: "/",
  },
  {
    label: "Emergencies",
    path: "/emergencies",
  },
  {
    label: "Responders",
    path: "/responders",
  },
  {
    label: "Responder Applications",
    path: "/responder-applications",
  },
  {
    label: "Notifications",
    path: "/notifications",
  },
  {
    label: "Timeline",
    path: "/timeline",
  },
];
