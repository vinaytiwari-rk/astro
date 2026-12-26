import React from 'react';
import type { ChartData } from '../../astro/types';
import { ProfessionalAstrologyToolsView } from '../professional/ProfessionalAstrologyToolsView';

interface GeneralPredictionPanelProps {
  chart: ChartData;
}

/**
 * Replaces the retired "360° Comprehensive Life Matrix Snapshot Dossier"
 * with the calculation-driven Professional Multi-Method Astrology System.
 */
export const GeneralPredictionPanel: React.FC<GeneralPredictionPanelProps> = ({ chart }) => {
  return <ProfessionalAstrologyToolsView chart={chart} initialDomain="briefing-qa" />;
};
