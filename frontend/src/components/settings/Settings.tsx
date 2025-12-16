import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { apiClient } from '../../lib/api';
import {
  User,
  Lock,
  Bell,
  Globe,
  Moon,
  Sun,
  Mic,
  Save,
  CheckCircle,
} from 'lucide-react';
import { toast } from '../../utils/toast';

export function Settings() {
  const { profile, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'preferences' | 'audio'>('profile');
  const [loading, setLoading] = useState(false);
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<string>('default');
  const [darkMode, setDarkMode] = useState(false);
  const [testingMic, setTestingMic] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [micError, setMicError] = useState<string>('');
  const micStreamRef = useRef<MediaStream | null>(null);
  const micAudioCtxRef = useRef<AudioContext | null>(null);
  const micAnalyserRef = useRef<AnalyserNode | null>(null);
  const micRafRef = useRef<number | null>(null);

  const [profileData, setProfileData] = useState({
    fullName: profile?.fullName || '',
    email: profile?.email || '',
  });

  useEffect(() => {
    loadAudioDevices();
    const savedTheme = localStorage.getItem('theme');
    setDarkMode(savedTheme === 'dark');
    
    // Load profile data
    const loadProfile = async () => {
      try {
        const profileData = await apiClient.getProfile();
        setProfileData({
          fullName: profileData.fullName || '',
          email: profileData.email || '',
        });
      } catch (error) {
        console.error('Error loading profile:', error);
      }
    };
    loadProfile();
  }, []);

  const loadAudioDevices = async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const audioInputs = devices.filter((device) => device.kind === 'audioinput');
      setAudioDevices(audioInputs);
    } catch (error) {
      console.error('Error loading audio devices:', error);
    }
  };

  const startMicTest = async () => {
    if (testingMic) return;
    setMicError('');
    try {
      const constraints: MediaStreamConstraints = {
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          deviceId: selectedDevice !== 'default' ? { exact: selectedDevice } : undefined,
        },
        video: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      micStreamRef.current = stream;

      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      micAudioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      micAnalyserRef.current = analyser;
      source.connect(analyser);

      const bufferLength = analyser.fftSize;
      const dataArray = new Uint8Array(bufferLength);

      const tick = () => {
        analyser.getByteTimeDomainData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          const v = dataArray[i] - 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / bufferLength);
        const level = Math.min(100, Math.max(0, Math.round((rms / 64) * 100)));
        setMicLevel(level);
        micRafRef.current = requestAnimationFrame(tick);
      };

      tick();
      setTestingMic(true);
    } catch (err: any) {
      console.error('Microphone test error:', err);
      setMicError(err?.message || 'Failed to access microphone');
      setTestingMic(false);
    }
  };

  const stopMicTest = async () => {
    if (micRafRef.current) {
      cancelAnimationFrame(micRafRef.current);
      micRafRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t: MediaStreamTrack) => t.stop());
      micStreamRef.current = null;
    }
    if (micAudioCtxRef.current) {
      try {
        await micAudioCtxRef.current.close();
      } catch {}
      micAudioCtxRef.current = null;
    }
    micAnalyserRef.current = null;
    setTestingMic(false);
    setMicLevel(0);
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    try {
      await updateProfile({ 
        fullName: profileData.fullName,
      });
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (currentPassword: string, newPassword: string) => {
    // Implement password change logic
    toast.info('Password change functionality coming soon');
  };

  const toggleTheme = () => {
    const newTheme = !darkMode;
    setDarkMode(newTheme);
    localStorage.setItem('theme', newTheme ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', newTheme);
    toast.success(`Switched to ${newTheme ? 'dark' : 'light'} mode`);
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'preferences', label: 'Preferences', icon: Bell },
    { id: 'audio', label: 'Audio', icon: Mic },
  ];

  return (
    <div className="h-full flex">
      {/* Sidebar Tabs */}
      <div className="w-64 bg-white border-r border-slate-200 p-4">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Settings</h2>
        <nav className="space-y-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === tab.id
                    ? 'bg-blue-50 text-blue-600 font-medium'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-3xl">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">Profile Information</h3>
                <p className="text-slate-600">Update your personal information</p>
              </div>

              <div className="bg-white rounded-lg border border-slate-200 p-6 space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={profileData.fullName}
                    onChange={(e) => setProfileData({ ...profileData, fullName: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={profileData.email}
                    disabled
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-500"
                  />
                  <p className="text-xs text-slate-500 mt-1">Email cannot be changed</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Avatar
                  </label>
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center">
                      <User className="w-10 h-10 text-white" />
                    </div>
                    <button className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">
                      Change Avatar
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleSaveProfile}
                  disabled={loading}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Save Changes
                </button>
              </div>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">Security Settings</h3>
                <p className="text-slate-600">Manage your password and security preferences</p>
              </div>

              <div className="bg-white rounded-lg border border-slate-200 p-6 space-y-6">
                <div>
                  <h4 className="font-semibold text-slate-900 mb-4">Change Password</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Current Password
                      </label>
                      <input
                        type="password"
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        New Password
                      </label>
                      <input
                        type="password"
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                      Update Password
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Preferences Tab */}
          {activeTab === 'preferences' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">Preferences</h3>
                <p className="text-slate-600">Customize your app experience</p>
              </div>

              <div className="bg-white rounded-lg border border-slate-200 p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-slate-900">Dark Mode</h4>
                    <p className="text-sm text-slate-600">Switch between light and dark themes</p>
                  </div>
                  <button
                    onClick={toggleTheme}
                    className={`relative w-14 h-8 rounded-full transition-colors ${
                      darkMode ? 'bg-blue-600' : 'bg-slate-300'
                    }`}
                  >
                    <div
                      className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                        darkMode ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-slate-900">Email Notifications</h4>
                    <p className="text-sm text-slate-600">Receive email updates about your transcriptions</p>
                  </div>
                  <input type="checkbox" defaultChecked className="w-5 h-5 text-blue-600" />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-slate-900">Auto-save Transcripts</h4>
                    <p className="text-sm text-slate-600">Automatically save completed transcriptions</p>
                  </div>
                  <input type="checkbox" defaultChecked className="w-5 h-5 text-blue-600" />
                </div>
              </div>
            </div>
          )}

          {/* Audio Tab */}
          {activeTab === 'audio' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">Audio Settings</h3>
                <p className="text-slate-600">Configure your audio input devices</p>
              </div>

              <div className="bg-white rounded-lg border border-slate-200 p-6 space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Default Microphone
                  </label>
                  <select
                    value={selectedDevice}
                    onChange={(e) => setSelectedDevice(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="default">Default Microphone</option>
                    {audioDevices.map((device) => (
                      <option key={device.deviceId} value={device.deviceId}>
                        {device.label || `Microphone ${device.deviceId.slice(0, 8)}`}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={loadAudioDevices}
                    className="mt-2 text-sm text-blue-600 hover:text-blue-700"
                  >
                    Refresh Device List
                  </button>
                </div>

                <div>
                  <h4 className="font-semibold text-slate-900 mb-2">Audio Test</h4>
                  <p className="text-sm text-slate-600 mb-4">
                    Test your microphone to ensure it's working correctly
                  </p>
                  <div className="flex items-center gap-4">
                    {!testingMic ? (
                      <button
                        onClick={startMicTest}
                        className="px-6 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                      >
                        Start Mic Test
                      </button>
                    ) : (
                      <button
                        onClick={stopMicTest}
                        className="px-6 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                      >
                        Stop Mic Test
                      </button>
                    )}
                    <div className="flex-1">
                      <div className="h-3 bg-slate-200 rounded">
                        <div
                          className="h-3 bg-green-500 rounded"
                          style={{ width: `${micLevel}%`, transition: 'width 100ms linear' }}
                        />
                      </div>
                      <div className="mt-1 text-xs text-slate-600">Level: {micLevel}%</div>
                    </div>
                  </div>
                  {micError && (
                    <div className="mt-2 text-sm text-red-600">{micError}</div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

