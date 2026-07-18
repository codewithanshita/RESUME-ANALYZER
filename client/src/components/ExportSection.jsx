import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiDownload, FiShare2, FiCopy, FiCheck } from 'react-icons/fi';
import jsPDF from 'jspdf';
import GlassCard from './GlassCard';

export default function ExportSection({ analysis = {} }) {
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleExportJSON = () => {
    try {
      const element = document.createElement('a');
      const file = new Blob([JSON.stringify(analysis, null, 2)], {
        type: 'application/json'
      });
      element.href = URL.createObjectURL(file);
      element.download = `resume-analysis-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    } catch (error) {
      console.error('Error exporting JSON:', error);
    }
  };

  const handleExportPDF = async () => {
    try {
      setLoading(true);
      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 15;
      let y = margin;

      // Header
      pdf.setFontSize(20);
      pdf.setTextColor(59, 130, 246);
      pdf.text('Resume Analysis Report', margin, y);
      y += 10;

      // Profile
      pdf.setFontSize(12);
      pdf.setTextColor(0, 0, 0);
      pdf.text(`Candidate: ${analysis.profileSummary?.candidateName}`, margin, y);
      y += 6;
      pdf.text(`Domain: ${analysis.profileSummary?.careerDomain}`, margin, y);
      y += 6;
      pdf.text(`Experience: ${analysis.profileSummary?.experienceLevel}`, margin, y);
      y += 10;

      // ATS Score
      pdf.setFontSize(14);
      pdf.setTextColor(59, 130, 246);
      pdf.text('ATS Analysis', margin, y);
      y += 8;

      pdf.setFontSize(10);
      pdf.setTextColor(0, 0, 0);
      pdf.text(`ATS Score: ${analysis.atsAnalysis?.atsScore}/100`, margin, y);
      y += 5;
      pdf.text(`Job Match: ${analysis.atsAnalysis?.jobMatchPercentage}%`, margin, y);
      y += 5;
      pdf.text(`Resume Strength: ${analysis.atsAnalysis?.resumeStrengthPercentage}%`, margin, y);
      y += 5;
      pdf.text(`Keyword Optimization: ${analysis.atsAnalysis?.keywordOptimizationPercentage}%`, margin, y);
      y += 10;

      // Skills
      pdf.setFontSize(14);
      pdf.setTextColor(59, 130, 246);
      pdf.text('Skills Analysis', margin, y);
      y += 8;

      pdf.setFontSize(10);
      pdf.setTextColor(0, 0, 0);
      const currentSkills = analysis.skillsAnalysis?.currentSkills?.map((s) => s.skill).join(', ');
      if (currentSkills) {
        const splitSkills = pdf.splitTextToSize(`Current Skills: ${currentSkills}`, pageWidth - 2 * margin);
        pdf.text(splitSkills, margin, y);
        y += splitSkills.length * 5 + 5;
      }

      const missingSkills = analysis.skillsAnalysis?.missingSkills?.map((s) => s.skill).join(', ');
      if (missingSkills) {
        const splitMissing = pdf.splitTextToSize(`Missing Skills: ${missingSkills}`, pageWidth - 2 * margin);
        pdf.text(splitMissing, margin, y);
        y += splitMissing.length * 5 + 5;
      }

      // Save PDF
      pdf.save(`resume-analysis-${new Date().toISOString().split('T')[0]}.pdf`);
      setLoading(false);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      setLoading(false);
    }
  };

  const handleCopyLink = () => {
    const json = JSON.stringify(analysis, null, 2);
    const encoded = btoa(json);
    const url = `${window.location.origin}?data=${encoded}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <GlassCard>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-4"
      >
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
          Export Your Analysis
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Export JSON */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleExportJSON}
            className="flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl"
          >
            <FiDownload className="text-xl" />
            <span>Export JSON</span>
          </motion.button>

          {/* Export PDF */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleExportPDF}
            disabled={loading}
            className="flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl"
          >
            <FiDownload className="text-xl" />
            <span>{loading ? 'Generating...' : 'Export PDF'}</span>
          </motion.button>

          {/* Share Link */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleCopyLink}
            className="flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl"
          >
            {copied ? (
              <>
                <FiCheck className="text-xl" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <FiCopy className="text-xl" />
                <span>Copy Link</span>
              </>
            )}
          </motion.button>
        </div>

        <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/50 rounded-lg p-4 text-sm text-blue-800 dark:text-blue-200">
          <p className="font-semibold mb-1">💡 Pro Tip:</p>
          <p>
            Download your analysis in JSON or PDF format to share with mentors, prepare for interviews,
            or track your progress over time.
          </p>
        </div>
      </motion.div>
    </GlassCard>
  );
}
