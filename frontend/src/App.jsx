import React, { useState } from 'react';
import AurasmileLanding from './components/AurasmileLanding';
import Sidebar from './components/Sidebar';
import TopStats from './components/TopStats';
import CameraViewfinder from './components/CameraViewfinder';
import ResultsDashboard from './components/ResultsDashboard';
import AuditLogsView from './components/AuditLogsView';
import ProfileView from './components/ProfileView';
import SettingsView from './components/SettingsView';

const DEFAULT_PROFILE = {
  name: 'Attending Clinician',
  email: 'clinician@dental.ai',
  clinic: 'Aurasmile Dental Clinic',
  department: 'Oral Diagnosis & Screening',
  license: 'DEN-2026-9041'
};

export default function App() {
  const [inTerminal, setInTerminal] = useState(() => {
    return localStorage.getItem('dental_in_terminal') === 'true';
  });

  const [clinicianProfile, setClinicianProfile] = useState(() => {
    const saved = localStorage.getItem('dental_profile');
    return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
  });

  const [currentTab, setCurrentTab] = useState('scan');
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleEnterTerminal = () => {
    setInTerminal(true);
    localStorage.setItem('dental_in_terminal', 'true');
  };

  const handleExitTerminal = () => {
    setInTerminal(false);
    localStorage.removeItem('dental_in_terminal');
    setResult(null);
  };

  const handleSaveProfile = (newProfile) => {
    setClinicianProfile(newProfile);
    localStorage.setItem('dental_profile', JSON.stringify(newProfile));
  };

  // 1. Cinematic Aurasmile Landing Page
  if (!inTerminal) {
    return (
      <AurasmileLanding onEnterTerminal={handleEnterTerminal} />
    );
  }

  // 2. Clinical Screening Terminal Workspace
  return (
    <div className="dashboard-layout">
      {/* Sidebar Navigation */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setCurrentTab(tab);
          if (tab === 'scan' && result) setResult(null);
        }}
        clinicianProfile={clinicianProfile}
        onLogout={handleExitTerminal}
      />

      {/* Main Workspace */}
      <main className="dashboard-main">
        {/* Real-time Status Strip */}

        {/* Tab Content */}
        {currentTab === 'scan' && (
          <>
            {!result ? (
              <CameraViewfinder
                onScanComplete={(scanData) => setResult(scanData)}
                isLoading={isLoading}
                setIsLoading={setIsLoading}
              />
            ) : (
              <ResultsDashboard
                result={result}
                onReset={() => setResult(null)}
              />
            )}
          </>
        )}

        {currentTab === 'history' && <AuditLogsView />}

        {currentTab === 'profile' && (
          <ProfileView
            profile={clinicianProfile}
            onSaveProfile={handleSaveProfile}
          />
        )}

        {currentTab === 'settings' && <SettingsView />}
      </main>
    </div>
  );
}
