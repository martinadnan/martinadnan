import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { LoginView } from './components/LoginView';
import { Layout } from './components/Layout';
import { DashboardView } from './components/DashboardView';
import { BeneficiariesView } from './components/BeneficiariesView';
import { AidTypesView } from './components/AidTypesView';
import { DonorsView } from './components/DonorsView';
import { IncomingStockView } from './components/IncomingStockView';
import { DistributeAidView } from './components/DistributeAidView';
import { SearchView } from './components/SearchView';
import { ReportsView } from './components/ReportsView';
import { AuditLogView } from './components/AuditLogView';
import { UsersView } from './components/UsersView';
import { BackupView } from './components/BackupView';
import { ReceiptModal } from './components/ReceiptModal';

const AppContent: React.FC = () => {
  const { currentUser, activeSection, hasAccess } = useApp();

  if (!currentUser) {
    return <LoginView />;
  }

  const renderSection = () => {
    const target = hasAccess(activeSection) ? activeSection : 'dashboard';
    switch (target) {
      case 'dashboard':
        return <DashboardView />;
      case 'beneficiaries':
        return <BeneficiariesView />;
      case 'aid_types':
        return <AidTypesView />;
      case 'donors':
        return <DonorsView />;
      case 'incoming':
        return <IncomingStockView />;
      case 'distribute':
        return <DistributeAidView />;
      case 'search':
        return <SearchView />;
      case 'reports':
        return <ReportsView />;
      case 'audit_log':
        return <AuditLogView />;
      case 'users':
        return <UsersView />;
      case 'backup':
        return <BackupView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <>
      <Layout>{renderSection()}</Layout>
      <ReceiptModal />
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
