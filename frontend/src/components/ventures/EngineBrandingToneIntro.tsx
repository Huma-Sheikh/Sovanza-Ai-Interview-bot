import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { VentureSidebar } from './VentureSidebar';
import { engineConfigData, EngineConfig } from '../../data/engineConfig';
import { Search, Settings, Mic, Link, Upload, X, Image, Video, FileText } from 'lucide-react';

export function EngineBrandingToneIntro() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { profile, loading } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMediaTab, setActiveMediaTab] = useState<'intro' | 'outro'>('intro');
  const [activeMediaButton, setActiveMediaButton] = useState<'coverImage' | 'introVideo' | 'thankYouCard' | null>('coverImage');

  // Get venture ID from URL params or default to '1'
  const ventureId = searchParams.get('ventureId') || '1';
  const config: EngineConfig | undefined = engineConfigData[ventureId];

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!profile || profile.role !== 'admin') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-600 text-lg mb-4">Access denied</p>
          <button
            onClick={() => navigate('/admin/login')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (!config) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-600 text-lg mb-4">Configuration not found</p>
          <button
            onClick={() => navigate('/admin/dashboard')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const [localConfig, setLocalConfig] = useState<EngineConfig>(config);

  const handleSave = () => {
    // This will be connected to backend later
    console.log('Saving configuration:', localConfig);
    // For now, just show success
    alert('Configuration saved successfully!');
  };

  const handleCancel = () => {
    // Reset to original config
    setLocalConfig(config);
    navigate('/admin/dashboard');
  };

  const replacePlaceholders = (text: string) => {
    return text
      .replace(/\[\[venture_name\]\]/g, localConfig.ventureName)
      .replace(/\[\[duration_minutes\]\]/g, localConfig.durationMinutes.toString())
      .replace(/\[\[founder_first_name\]\]/g, 'Alex');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <VentureSidebar activeItem="engine" />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-8 py-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                  Venture configuration
                </span>
              </div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2">Branding, tone & intro flow</h1>
              <p className="text-slate-600">
                Configure the essentials for this ventures candidate experience in three quick sections: branding, voice, and intro/outro.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search ventures"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              {profile && (
                <div className="w-10 h-10 bg-slate-300 rounded-full flex items-center justify-center overflow-hidden">
                  {profile.avatarUrl ? (
                    <img
                      src={profile.avatarUrl}
                      alt={profile.fullName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-slate-600 text-sm font-medium">
                      {profile.fullName?.charAt(0) || 'A'}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-8 py-6">
          {/* Branding Section */}
          <BrandingSection
            branding={localConfig.branding}
            onChange={(branding) => setLocalConfig({ ...localConfig, branding })}
          />

          {/* Tone & Writing Style Section */}
          <ToneSection
            tone={localConfig.tone}
            onChange={(tone) => setLocalConfig({ ...localConfig, tone })}
          />

          {/* Intro & Outro Section */}
          <IntroOutroSection
            introOutro={localConfig.introOutro}
            durationMinutes={localConfig.durationMinutes}
            ventureName={localConfig.ventureName}
            activeMediaTab={activeMediaTab}
            activeMediaButton={activeMediaButton}
            onActiveMediaTabChange={setActiveMediaTab}
            onActiveMediaButtonChange={setActiveMediaButton}
            onChange={(introOutro) => setLocalConfig({ ...localConfig, introOutro })}
          />
        </div>

        {/* Footer */}
        <div className="bg-white border-t border-slate-200 px-8 py-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-600">
              Branding & tone These settings apply only to this venture.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={handleCancel}
                className="px-4 py-2 text-slate-700 hover:text-slate-900 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => navigate('/admin/dashboard/engine/preview')}
                className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium"
              >
                Preview interview
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Save changes
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Branding Section Component
function BrandingSection({
  branding,
  onChange,
}: {
  branding: EngineConfig['branding'];
  onChange: (branding: EngineConfig['branding']) => void;
}) {
  const [logoImage, setLogoImage] = useState<string | null>(branding.logo.imageUrl || null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const imageUrl = reader.result as string;
        setLogoImage(imageUrl);
        onChange({
          ...branding,
          logo: { ...branding.logo, imageUrl },
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    setLogoImage(null);
    onChange({
      ...branding,
      logo: { ...branding.logo, imageUrl: undefined },
    });
  };

  const handleColorChange = (colorType: 'primary' | 'secondary' | 'accent', value: string) => {
    onChange({
      ...branding,
      colors: {
        ...branding.colors,
        [colorType]: value,
      },
    });
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
      <div className="flex items-center gap-3 mb-4">
        <Settings className="w-5 h-5 text-slate-600" />
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Branding</h2>
          <p className="text-sm text-slate-600">Logo and colors that appear across the interview.</p>
        </div>
      </div>

      {/* Logo Subsection */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-900 mb-2">Logo</h3>
        <p className="text-xs text-slate-600 mb-3">Shown on all interview screens.</p>
        <div className="flex items-start gap-4">
          <div className="flex flex-col items-center gap-2">
            {logoImage ? (
              <div className="w-24 h-24 rounded border-2 border-slate-300 overflow-hidden">
                <img src={logoImage} alt="Venture logo" className="w-full h-full object-cover" />
              </div>
            ) : (
              <div
                className="w-24 h-24 rounded border-2 border-slate-300 flex items-center justify-center text-white font-bold text-xl"
                style={{ backgroundColor: branding.logo.backgroundColor }}
              >
                {branding.logo.initials}
              </div>
            )}
            <span className="text-sm text-slate-700">Venture logo</span>
            <span className="text-xs text-slate-500">PNG or SVG, square, transparent background.</span>
          </div>
          <div className="flex flex-col gap-2 mt-2">
            <label className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4" />
              Upload logo
              <input
                type="file"
                accept="image/png,image/svg+xml"
                onChange={handleLogoUpload}
                className="hidden"
              />
            </label>
            {logoImage && (
              <button
                onClick={handleRemoveLogo}
                className="px-4 py-2 text-slate-700 hover:text-slate-900 font-medium text-sm"
              >
                Remove
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Colors Subsection */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Colors</h3>
            <p className="text-xs text-slate-600">Fast presets for primary, secondary, and accent.</p>
          </div>
          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
            Candidate-facing
          </span>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">Primary</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={branding.colors.primary}
                onChange={(e) => handleColorChange('primary', e.target.value)}
                className="w-12 h-12 rounded border-2 border-slate-300 cursor-pointer"
              />
              <input
                type="text"
                value={branding.colors.primary}
                onChange={(e) => handleColorChange('primary', e.target.value)}
                className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">Secondary</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={branding.colors.secondary}
                onChange={(e) => handleColorChange('secondary', e.target.value)}
                className="w-12 h-12 rounded border-2 border-slate-300 cursor-pointer"
              />
              <input
                type="text"
                value={branding.colors.secondary}
                onChange={(e) => handleColorChange('secondary', e.target.value)}
                className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">Accent</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={branding.colors.accent}
                onChange={(e) => handleColorChange('accent', e.target.value)}
                className="w-12 h-12 rounded border-2 border-slate-300 cursor-pointer"
              />
              <input
                type="text"
                value={branding.colors.accent}
                onChange={(e) => handleColorChange('accent', e.target.value)}
                className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Tone & Writing Style Section Component
function ToneSection({
  tone,
  onChange,
}: {
  tone: EngineConfig['tone'];
  onChange: (tone: EngineConfig['tone']) => void;
}) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
      <div className="flex items-center gap-3 mb-4">
        <Mic className="w-5 h-5 text-slate-600" />
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Tone & writing style</h2>
          <p className="text-sm text-slate-600">How the assistant speaks to candidates.</p>
        </div>
      </div>

      {/* Tone Subsection */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-900 mb-2">Tone</h3>
        <p className="text-xs text-slate-600 mb-3">Choose the overall personality.</p>
        <select
          value={tone.preset}
          onChange={(e) => onChange({ ...tone, preset: e.target.value })}
          className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
        >
          <option>Professional, friendly</option>
          <option>Professional, formal</option>
          <option>Casual, friendly</option>
          <option>Professional, empathetic</option>
          <option>Professional</option>
        </select>
      </div>

      {/* Key Rules Subsection */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-900 mb-2">Key rules</h3>
        <div className="space-y-2">
          {tone.keyRules.map((rule, index) => (
            <div key={index} className="flex items-start gap-2">
              <span className="text-slate-400 mt-1">•</span>
              <input
                type="text"
                value={rule}
                onChange={(e) => {
                  const newRules = [...tone.keyRules];
                  newRules[index] = e.target.value;
                  onChange({ ...tone, keyRules: newRules });
                }}
                className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Preview Subsection */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Preview</h3>
            <p className="text-xs text-slate-600">Example using current settings.</p>
          </div>
          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
            Voice
          </span>
        </div>
        <textarea
          value={tone.preview}
          onChange={(e) => onChange({ ...tone, preview: e.target.value })}
          className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-slate-50"
          rows={3}
        />
        <p className="text-xs text-slate-500 mt-1">Candidate preview</p>
      </div>
    </div>
  );
}

// Intro & Outro Section Component
function IntroOutroSection({
  introOutro,
  durationMinutes,
  ventureName,
  activeMediaTab,
  activeMediaButton,
  onActiveMediaTabChange,
  onActiveMediaButtonChange,
  onChange,
}: {
  introOutro: EngineConfig['introOutro'];
  durationMinutes: number;
  ventureName: string;
  activeMediaTab: 'intro' | 'outro';
  activeMediaButton: 'coverImage' | 'introVideo' | 'thankYouCard' | null;
  onActiveMediaTabChange: (tab: 'intro' | 'outro') => void;
  onActiveMediaButtonChange: (button: 'coverImage' | 'introVideo' | 'thankYouCard' | null) => void;
  onChange: (introOutro: EngineConfig['introOutro']) => void;
}) {
  const replacePlaceholders = (text: string) => {
    return text
      .replace(/\[\[venture_name\]\]/g, ventureName)
      .replace(/\[\[duration_minutes\]\]/g, durationMinutes.toString())
      .replace(/\[\[founder_first_name\]\]/g, 'Alex');
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
      <div className="flex items-center gap-3 mb-4">
        <Link className="w-5 h-5 text-slate-600" />
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Intro & outro</h2>
          <p className="text-sm text-slate-600">What candidates see at the beginning and end.</p>
        </div>
      </div>

      {/* Intro Message Subsection */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-slate-900">Intro message</h3>
          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
            First screen
          </span>
        </div>
        <textarea
          value={introOutro.introMessage}
          onChange={(e) => onChange({ ...introOutro, introMessage: e.target.value })}
          className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
          rows={2}
        />
      </div>

      {/* Media (optional) Subsection */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-900 mb-2">Media (optional)</h3>
        <p className="text-xs text-slate-600 mb-3">Add a light visual layer.</p>
        <div className="flex items-center gap-2 mb-3">
          <button
            onClick={() => onActiveMediaButtonChange('coverImage')}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors flex items-center gap-2 ${
              activeMediaButton === 'coverImage'
                ? 'bg-blue-600 text-white'
                : 'border border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Image className="w-4 h-4" />
            Cover image
          </button>
          <button
            onClick={() => onActiveMediaButtonChange('introVideo')}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors flex items-center gap-2 ${
              activeMediaButton === 'introVideo'
                ? 'bg-blue-600 text-white'
                : 'border border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Video className="w-4 h-4" />
            Intro video
          </button>
          <button
            onClick={() => onActiveMediaButtonChange('thankYouCard')}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors flex items-center gap-2 ${
              activeMediaButton === 'thankYouCard'
                ? 'bg-blue-600 text-white'
                : 'border border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <FileText className="w-4 h-4" />
            Thank you card
          </button>
        </div>
        <div className="flex items-center gap-2 border-b border-slate-200">
          <button
            onClick={() => onActiveMediaTabChange('intro')}
            className={`px-4 py-2 text-sm font-medium ${
              activeMediaTab === 'intro'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Intro
          </button>
          <button
            onClick={() => onActiveMediaTabChange('outro')}
            className={`px-4 py-2 text-sm font-medium ${
              activeMediaTab === 'outro'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Outro
          </button>
        </div>
      </div>

      {/* Outro Message Subsection */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-slate-900">Outro message</h3>
          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
            Thank you
          </span>
        </div>
        <textarea
          value={introOutro.outroMessage}
          onChange={(e) => onChange({ ...introOutro, outroMessage: e.target.value })}
          className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
          rows={2}
        />
      </div>

      {/* Quick Preview Subsection */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-slate-900">Quick preview</h3>
          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
            Experience
          </span>
        </div>
        <textarea
          value={replacePlaceholders(introOutro.quickPreview)}
          readOnly
          className="w-full p-3 border border-slate-300 rounded-lg text-sm bg-slate-50"
          rows={3}
        />
        <p className="text-xs text-slate-500 mt-1">Uses current branding & tone</p>
        <div className="flex items-center gap-3 mt-3">
          <button className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium text-sm">
            Edit intro / outro
          </button>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm">
            Full preview
          </button>
        </div>
      </div>
    </div>
  );
}

