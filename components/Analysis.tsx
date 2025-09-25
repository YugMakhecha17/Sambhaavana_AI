import React from 'react';
import type { Candidate, AnalysisResult } from '../types';

interface AnalysisProps {
    candidates: Candidate[];
    jobBrief: string;
    analysisResults: AnalysisResult[];
    onAnalyze: () => void;
    isAnalyzing: boolean;
    error: string | null;
}

const getScoreColorClasses = (score: number) => {
    if (score > 80) return { text: 'text-green-600', bg: 'bg-green-600' };
    if (score >= 60) return { text: 'text-amber-600', bg: 'bg-amber-600' };
    return { text: 'text-red-600', bg: 'bg-red-600' };
};

const AnalysisCard: React.FC<{ result: AnalysisResult }> = ({ result }) => {
    const { text: scoreTextColor } = getScoreColorClasses(result.score);
    return (
        <div 
            className="bg-white p-6 rounded-lg border border-slate-200 flex flex-col transition-shadow duration-300 shadow-md hover:shadow-xl"
        >
            <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-bold text-[--text-charcoal] mr-4">{result.candidateName}</h3>
                <span className={`text-xl font-bold flex-shrink-0 ${scoreTextColor}`}>{result.score}%</span>
            </div>
            <div className="space-y-4">
                 <div>
                    <h4 className="text-sm font-semibold text-[--secondary-gray] mb-2">Top Matching Skills</h4>
                    <div className="flex flex-wrap gap-2">
                        {(result.topSkills || []).slice(0, 5).map(skill => (
                            <span key={skill} className="px-2 py-1 text-xs font-medium text-[--primary-indigo] bg-indigo-100 rounded-full">
                                {skill}
                            </span>
                        ))}
                    </div>
                </div>
                <div>
                     <h4 className="text-sm font-semibold text-[--secondary-gray] mb-2">AI Reasoning</h4>
                    <p className="text-sm text-[--secondary-gray] leading-relaxed border-t border-slate-200 pt-4">{result.reasoning}</p>
                </div>
            </div>
        </div>
    );
};

const BarChart: React.FC<{ results: AnalysisResult[] }> = ({ results }) => {
    const maxScore = 100;

    return (
        <div className="space-y-4">
            {results.map(result => {
                 const { bg: scoreBgColor } = getScoreColorClasses(result.score);
                 return (
                    <div key={result.candidateId} className="flex items-center">
                        <div className="w-1/4 text-sm font-medium text-[--secondary-gray] truncate pr-4">{result.candidateName}</div>
                        <div className="w-3/4 bg-slate-200 rounded-full h-6">
                            <div
                                className={`h-6 rounded-full flex items-center justify-end pr-2 text-white text-xs font-bold transition-all duration-1000 ease-out ${scoreBgColor}`}
                                style={{ width: `${(result.score / maxScore) * 100}%` }}
                            >
                               {result.score}%
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};


export const Analysis: React.FC<AnalysisProps> = ({ candidates, jobBrief, analysisResults, onAnalyze, isAnalyzing, error }) => {
    const hasSufficientData = candidates.length > 0 && jobBrief;
    const sortedResults = [...analysisResults].sort((a, b) => b.score - a.score);

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-[--text-charcoal]">Candidate Analysis</h1>
                <p className="text-[--secondary-gray] mt-1">AI-powered insights to identify the best talent for your role.</p>
            </div>

            {!hasSufficientData && (
                 <div className="bg-white p-6 rounded-lg text-center shadow-md border border-slate-200">
                    <svg className="mx-auto h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                    </svg>
                    <h3 className="mt-2 text-sm font-medium text-[--text-charcoal]">No Data to Analyze</h3>
                    <p className="mt-1 text-sm text-[--secondary-gray]">
                        Please start a search on the Dashboard to view candidates and run an analysis.
                    </p>
                </div>
            )}

            {hasSufficientData && (
                <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
                    <h2 className="text-lg font-semibold text-[--text-charcoal]">Job Brief Summary</h2>
                    <p className="text-sm text-[--secondary-gray] mt-2 italic">"{jobBrief}"</p>
                    <button
                        onClick={onAnalyze}
                        disabled={isAnalyzing || analysisResults.length > 0}
                        className="mt-4 inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-[--primary-indigo] hover:bg-[--primary-indigo-hover] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[--primary-indigo-hover] disabled:bg-slate-400 disabled:cursor-not-allowed transition-all duration-300 hover:-translate-y-0.5 disabled:transform-none"
                    >
                        {isAnalyzing ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Analyzing...
                            </>
                        ) : (analysisResults.length > 0 ? 'Analysis Complete' : 'Perform Analysis')}
                    </button>
                </div>
            )}
            
            {error && (
                <div className="bg-red-100 border-l-4 border-red-500 p-4 rounded-md">
                    <p className="text-sm text-red-700">{error}</p>
                </div>
            )}

            {sortedResults.length > 0 && (
                 <div className="space-y-8">
                    <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
                        <h2 className="text-2xl font-bold text-[--text-charcoal] mb-4">Candidate Score Overview</h2>
                        <BarChart results={sortedResults} />
                    </div>
        
                    <div>
                        <h2 className="text-2xl font-bold text-[--text-charcoal] mb-4">Detailed Breakdown</h2>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {sortedResults.map(result => (
                                <AnalysisCard key={result.candidateId} result={result} />
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};