import React from 'react';
import { useNavigate } from 'react-router-dom';

export interface VentureProfile {
  id: string;
  title: string;
  tag: string;
  tagColor: 'green' | 'blue';
  description: string;
  interviews: number;
  stage?: string | null;
  owner?: string | null;
  program?: string | null;
  client?: string | null;
  cluster?: string | null;
  cohort?: string | null;
  risk?: string | null;
  region?: string | null;
  isTemplate?: boolean;
  lastUpdated?: string | null;
}

interface VentureCardProps {
  venture: VentureProfile;
}

export function VentureCard({ venture }: VentureCardProps) {
  const navigate = useNavigate();

  const getTagStyles = () => {
    if (venture.tagColor === 'green') {
      return 'bg-green-100 text-green-700';
    }
    return 'bg-blue-100 text-blue-700';
  };

  const formatDetails = () => {
    const parts: string[] = [];
    
    if (venture.interviews !== undefined) {
      parts.push(`${venture.interviews} interviews`);
    }
    
    if (venture.stage) {
      parts.push(`Stage: ${venture.stage}`);
    }
    
    if (venture.owner) {
      parts.push(`Owner: ${venture.owner}`);
    }
    
    if (venture.program) {
      parts.push(`Program: ${venture.program}`);
    }
    
    if (venture.client) {
      parts.push(`Client: ${venture.client}`);
    }
    
    if (venture.cluster) {
      parts.push(`Cluster: ${venture.cluster}`);
    }
    
    if (venture.cohort) {
      parts.push(`Cohort: ${venture.cohort}`);
    }
    
    if (venture.risk) {
      parts.push(`Risk: ${venture.risk}`);
    }
    
    if (venture.region) {
      parts.push(`Region: ${venture.region}`);
    }
    
    if (venture.isTemplate) {
      parts.push('Template pack');
    }
    
    if (venture.lastUpdated) {
      parts.push(`Last updated ${venture.lastUpdated}`);
    }
    
    return parts.join(' ');
  };

  const handleClick = () => {
    navigate(`/admin/dashboard/venture/${venture.id}`);
  };

  return (
    <div 
      onClick={handleClick}
      className="bg-white rounded-lg border border-blue-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
    >
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-lg font-semibold text-slate-900">{venture.title}</h3>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTagStyles()}`}>
          {venture.tag}
        </span>
      </div>
      
      <p className="text-slate-600 text-sm mb-4 leading-relaxed">
        {venture.description}
      </p>
      
      <div className="text-sm text-slate-600">
        {formatDetails()}
      </div>
    </div>
  );
}

