import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { VentureSidebar } from './VentureSidebar';
import { whiteLabelData, WhiteLabelConfig } from '../../data/whiteLabelData';
import {
  Download,
  Save,
  Upload,
  Code,
  Copy,
  Eye,
  Monitor,
  Palette,
  Type,
  Globe,
  Settings,
} from 'lucide-react';

export function WhiteLabelPage() {
  const navigate = useNavigate();
  const { profile, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<'platform' | 'cloning' | 'theming' | 'preview'>('platform');
  const [config, setConfig] = useState<WhiteLabelConfig>(whiteLabelData);
  const [previewMode, setPreviewMode] = useState<'platform' | 'venture'>('platform');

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

  const handleSave = () => {
    console.log('Saving white-label config:', config);
    alert('Configuration saved and published successfully!');
  };

  const handleExport = () => {
    console.log('Exporting config:', config);
    alert('Configuration exported successfully!');
  };

  const handleClone = (templateId: string) => {
    console.log('Cloning template:', templateId);
    alert('Venture cloned successfully!');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <VentureSidebar activeItem="white-label" />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-8 py-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-slate-900 mb-2">White-label configuration</h1>
              <p className="text-slate-600">
                Control platform branding, clone ventures, and manage themes from a single workspace.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleExport}
                className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors font-medium flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export config
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                Save & publish
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-2 border-b border-slate-200">
            {[
              { id: 'platform', label: 'Platform branding' },
              { id: 'cloning', label: 'Venture cloning' },
              { id: 'theming', label: 'Theming structure' },
              { id: 'preview', label: 'Save & preview' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-3 gap-6 px-8 py-6">
            {/* Left Column - Main Content */}
            <div className="col-span-2 space-y-6">
              {activeTab === 'platform' && (
                <PlatformBrandingSection
                  branding={config.platformBranding}
                  onChange={(branding) => setConfig({ ...config, platformBranding: branding })}
                />
              )}

              {activeTab === 'cloning' && (
                <VentureCloningSection
                  templates={config.ventureTemplates}
                  onClone={handleClone}
                />
              )}

              {activeTab === 'theming' && (
                <ThemingStructureSection
                  config={config}
                  onChange={setConfig}
                />
              )}

              {activeTab === 'preview' && (
                <SavePreviewSection
                  config={config}
                  onSave={handleSave}
                />
              )}
            </div>

            {/* Right Column - Live Preview */}
            <div className="col-span-1">
              <LiveThemePreview
                config={config}
                previewMode={previewMode}
                onPreviewModeChange={setPreviewMode}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Platform Branding Section Component
function PlatformBrandingSection({
  branding,
  onChange,
}: {
  branding: WhiteLabelConfig['platformBranding'];
  onChange: (branding: WhiteLabelConfig['platformBranding']) => void;
}) {
  const handleLogoUpload = (type: 'primary' | 'secondary', file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (type === 'primary') {
        onChange({
          ...branding,
          primaryLogo: { ...branding.primaryLogo, url: reader.result as string },
        });
      } else {
        onChange({
          ...branding,
          secondaryLogo: { ...branding.secondaryLogo, url: reader.result as string },
        });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-2">Platform-wide branding</h2>
        <p className="text-sm text-slate-600">Logos, colors, and typography used across all ventures.</p>
      </div>

      <div className="space-y-6">
        {/* Primary Logo */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Primary logo</label>
          <p className="text-xs text-slate-500 mb-2">{branding.primaryLogo.label}</p>
          <div className="flex items-center gap-3">
            {branding.primaryLogo.url ? (
              <img src={branding.primaryLogo.url} alt="Primary logo" className="w-16 h-16 object-contain" />
            ) : (
              <div className="w-16 h-16 border-2 border-dashed border-slate-300 rounded-lg flex items-center justify-center">
                <Upload className="w-6 h-6 text-slate-400" />
              </div>
            )}
            <div className="flex-1">
              <input
                type="text"
                value={branding.primaryLogo.format}
                readOnly
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-slate-50"
              />
            </div>
            <label className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer text-sm font-medium">
              Browse
              <input
                type="file"
                accept="image/png,image/svg+xml"
                onChange={(e) => e.target.files?.[0] && handleLogoUpload('primary', e.target.files[0])}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Secondary Logo */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Secondary logo</label>
          <p className="text-xs text-slate-500 mb-2">{branding.secondaryLogo.label}</p>
          <p className="text-xs text-slate-500 mb-3">{branding.secondaryLogo.description}</p>
          <div className="flex items-center gap-3">
            {branding.secondaryLogo.url ? (
              <img src={branding.secondaryLogo.url} alt="Secondary logo" className="w-16 h-16 object-contain" />
            ) : (
              <div className="w-16 h-16 border-2 border-dashed border-slate-300 rounded-lg flex items-center justify-center">
                <Upload className="w-6 h-6 text-slate-400" />
              </div>
            )}
            <div className="flex-1">
              <input
                type="text"
                placeholder="Upload alternate logo"
                readOnly
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-slate-50"
              />
            </div>
            <label className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer text-sm font-medium">
              Browse
              <input
                type="file"
                accept="image/png,image/svg+xml"
                onChange={(e) => e.target.files?.[0] && handleLogoUpload('secondary', e.target.files[0])}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Primary Color */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Primary color</label>
          <p className="text-xs text-slate-500 mb-2">Buttons & highlights</p>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={branding.primaryColor}
              onChange={(e) => onChange({ ...branding, primaryColor: e.target.value })}
              className="w-16 h-16 rounded border-2 border-slate-300 cursor-pointer"
            />
            <input
              type="text"
              value={branding.primaryColor}
              onChange={(e) => onChange({ ...branding, primaryColor: e.target.value })}
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono"
            />
            <button className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm font-medium">
              Pick color
            </button>
          </div>
        </div>

        {/* Secondary Color */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Secondary color</label>
          <p className="text-xs text-slate-500 mb-2">Navigation & headings</p>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={branding.secondaryColor}
              onChange={(e) => onChange({ ...branding, secondaryColor: e.target.value })}
              className="w-16 h-16 rounded border-2 border-slate-300 cursor-pointer"
            />
            <input
              type="text"
              value={branding.secondaryColor}
              onChange={(e) => onChange({ ...branding, secondaryColor: e.target.value })}
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono"
            />
            <button className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm font-medium">
              Pick color
            </button>
          </div>
        </div>

        {/* Typography */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Typography</label>
          <p className="text-xs text-slate-500 mb-3">Platform defaults</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-600 mb-1">Heading font - {branding.typography.headingWeight}</label>
              <select
                value={branding.typography.headingFont}
                onChange={(e) =>
                  onChange({
                    ...branding,
                    typography: { ...branding.typography, headingFont: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              >
                <option>System Sans</option>
                <option>Inter</option>
                <option>Roboto</option>
                <option>Open Sans</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-600 mb-1">Body font - {branding.typography.bodyWeight}</label>
              <select
                value={branding.typography.bodyFont}
                onChange={(e) =>
                  onChange({
                    ...branding,
                    typography: { ...branding.typography, bodyFont: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              >
                <option>System Sans</option>
                <option>Inter</option>
                <option>Roboto</option>
                <option>Open Sans</option>
              </select>
            </div>
          </div>
        </div>

        {/* Branding URL */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Branding URL</label>
          <p className="text-xs text-slate-500 mb-2">Custom domain or subdomain</p>
          <input
            type="text"
            value={branding.brandingUrl}
            onChange={(e) => onChange({ ...branding, brandingUrl: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
          />
        </div>

        {/* Advanced Overrides */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Advanced overrides</label>
          <p className="text-xs text-slate-500 mb-3">CSS / JS</p>
          <button className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm font-medium flex items-center gap-2">
            <Code className="w-4 h-4" />
            Add custom CSS or JavaScript
          </button>
        </div>
      </div>
    </div>
  );
}

// Venture Cloning Section Component
function VentureCloningSection({
  templates,
  onClone,
}: {
  templates: WhiteLabelConfig['ventureTemplates'];
  onClone: (id: string) => void;
}) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-2">Venture cloning</h2>
          <p className="text-sm text-slate-600">Spin up new ventures with existing branding, flows, and tone.</p>
        </div>
        <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
          Templates & ventures
        </button>
      </div>

      <div className="space-y-4">
        {templates.map((template) => (
          <div
            key={template.id}
            className="border border-slate-200 rounded-lg p-4 flex items-center justify-between"
          >
            <div className="flex-1">
              <h3 className="font-medium text-slate-900 mb-1">{template.name}</h3>
              <p className="text-sm text-slate-600 mb-1">{template.description}</p>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">Last updated {template.lastUpdated}</span>
                <span className="text-xs text-slate-400">•</span>
                <span className={`text-xs font-medium ${
                  template.theme.status === 'Live' ? 'text-green-600' : 'text-yellow-600'
                }`}>
                  {template.theme.name}: {template.theme.status}
                </span>
              </div>
            </div>
            <button
              onClick={() => onClone(template.id)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm flex items-center gap-2"
            >
              <Copy className="w-4 h-4" />
              Clone
            </button>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-6 border-t border-slate-200">
        <p className="text-sm text-slate-600">
          Cloning copies logos, colors, fonts, interview flows, and venture preferences. You can fine-tune each cloned venture's theme below before publishing.
        </p>
      </div>
    </div>
  );
}

// Theming Structure Section Component
function ThemingStructureSection({
  config,
  onChange,
}: {
  config: WhiteLabelConfig;
  onChange: (config: WhiteLabelConfig) => void;
}) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-2">Venture-specific theming</h2>
          <p className="text-sm text-slate-600">Override platform defaults at the venture level.</p>
        </div>
        <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
          Overrides
        </button>
      </div>

      <div className="space-y-6">
        {/* Theme Templates */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">Theme templates</label>
          <div className="grid grid-cols-2 gap-3">
            {config.themeTemplates.map((template) => (
              <button
                key={template.id}
                onClick={() => {
                  const updated = config.themeTemplates.map((t) =>
                    t.id === template.id ? { ...t, selected: true } : { ...t, selected: false }
                  );
                  onChange({ ...config, themeTemplates: updated });
                }}
                className={`p-4 border-2 rounded-lg text-left transition-colors ${
                  template.selected
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="font-medium text-slate-900 mb-1">{template.name}</div>
                <div className="text-xs text-slate-600">{template.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Button Style */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">Button style</label>
          <p className="text-xs text-slate-500 mb-3">Per venture</p>
          <div className="flex items-center gap-3">
            {['Rounded', 'Sharp', 'Outline'].map((style) => (
              <button
                key={style}
                onClick={() => onChange({ ...config, buttonStyle: style as any })}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  config.buttonStyle === style
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {style}
              </button>
            ))}
          </div>
        </div>

        {/* Navigation Style */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">Navigation style</label>
          <p className="text-xs text-slate-500 mb-3">Header vs sidebar</p>
          <div className="flex items-center gap-3">
            {['Top navigation', 'Side navigation'].map((style) => (
              <button
                key={style}
                onClick={() => onChange({ ...config, navigationStyle: style as any })}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  config.navigationStyle === style
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {style}
              </button>
            ))}
          </div>
        </div>

        {/* Allow Venture Overrides */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-200">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Allow venture-level overrides
            </label>
            <p className="text-xs text-slate-500">
              Let ventures update palettes, logos, and fonts independently.
            </p>
          </div>
          <button
            onClick={() => onChange({ ...config, allowVentureOverrides: !config.allowVentureOverrides })}
            className={`relative w-12 h-6 rounded-full transition-colors ${
              config.allowVentureOverrides ? 'bg-blue-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                config.allowVentureOverrides ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}

// Save Preview Section Component
function SavePreviewSection({
  config,
  onSave,
}: {
  config: WhiteLabelConfig;
  onSave: () => void;
}) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6">
      <h2 className="text-lg font-semibold text-slate-900 mb-4">Save & Preview</h2>
      <p className="text-sm text-slate-600 mb-6">
        Review your changes and preview how they will appear across all ventures before publishing.
      </p>
      <button
        onClick={onSave}
        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
      >
        Save & Publish Changes
      </button>
    </div>
  );
}

// Live Theme Preview Component
function LiveThemePreview({
  config,
  previewMode,
  onPreviewModeChange,
}: {
  config: WhiteLabelConfig;
  previewMode: 'platform' | 'venture';
  onPreviewModeChange: (mode: 'platform' | 'venture') => void;
}) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 sticky top-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Live theme preview</h2>
          <p className="text-sm text-slate-600">
            Reflects the current combination of platform & venture settings.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="px-3 py-1.5 border border-slate-300 rounded text-sm font-medium hover:bg-slate-50">
            <Eye className="w-4 h-4 inline mr-1" />
            Preview
          </button>
          <button className="px-3 py-1.5 border border-slate-300 rounded text-sm font-medium hover:bg-slate-50">
            <Monitor className="w-4 h-4 inline mr-1" />
            Candidate app
          </button>
        </div>
      </div>

      {/* Preview Window */}
      <div className="border-2 border-slate-200 rounded-lg p-4 bg-slate-50 mb-4">
        <div className="bg-white rounded p-4 space-y-3">
          <div className="text-center text-sm font-medium text-slate-900 mb-4">Your brand</div>
          <div className="flex items-center justify-center mb-4">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: config.platformBranding.primaryColor }}
            />
          </div>
          <div className="space-y-2">
            <div
              className="p-3 rounded text-center text-white text-xs"
              style={{ backgroundColor: config.platformBranding.primaryColor }}
            >
              Intro screen
              <div className="text-xs opacity-90 mt-1">Logo, primary color</div>
            </div>
            <div
              className="p-3 rounded text-center text-white text-xs"
              style={{ backgroundColor: config.platformBranding.primaryColor }}
            >
              Voice interview
              <div className="text-xs opacity-90 mt-1">Progress, waveform styling</div>
            </div>
            <div
              className="p-3 rounded text-center text-white text-xs"
              style={{ backgroundColor: config.platformBranding.primaryColor }}
            >
              Summary
              <div className="text-xs opacity-90 mt-1">Success green & CTA</div>
            </div>
          </div>
        </div>
      </div>

      {/* Preview Mode Toggle */}
      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={() => onPreviewModeChange('platform')}
          className={`flex-1 px-3 py-2 rounded text-sm font-medium ${
            previewMode === 'platform'
              ? 'bg-blue-600 text-white'
              : 'border border-slate-300 text-slate-700 hover:bg-slate-50'
          }`}
        >
          Platform theme
        </button>
        <button
          onClick={() => onPreviewModeChange('venture')}
          className={`flex-1 px-3 py-2 rounded text-sm font-medium ${
            previewMode === 'venture'
              ? 'bg-blue-600 text-white'
              : 'border border-slate-300 text-slate-700 hover:bg-slate-50'
          }`}
        >
          Venture override
        </button>
      </div>

      <button className="w-full text-sm text-blue-600 hover:text-blue-700 font-medium mb-4">
        Open full-screen preview
      </button>

      <p className="text-xs text-slate-500">
        Use the controls on the left to adjust logos, palettes, and templates. The preview updates in real time before you publish changes to all ventures.
      </p>
    </div>
  );
}

