import { IonSpinner } from '@ionic/react';
import { Navigate } from 'react-router-dom';

import { useAuth } from '../contexts/auth';

const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="ion-padding ion-text-center">
        <IonSpinner />
      </div>
    );
  }

  return user ? <>{children}</> : <Navigate to="/login" replace />;
};

export default RequireAuth;
