import { LocationProvider } from '@/context/LocationContext';

// AuthProvider is now in the root layout — no need to repeat it here
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <LocationProvider>
      {children}
    </LocationProvider>
  );
}
