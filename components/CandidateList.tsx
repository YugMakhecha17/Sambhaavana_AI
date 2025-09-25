import React from 'react';
import type { Candidate } from '../types';

const CandidateCard: React.FC<{ candidate: Candidate }> = ({ candidate }) => (
    <div 
        className="bg-white p-6 rounded-lg border border-slate-200 flex flex-col h-full transition-shadow duration-300 shadow-md hover:shadow-xl"
    >
        <div className="flex justify-between items-start">
            <div className="flex-1 pr-4">
                {candidate.linkedinUrl ? (
                    <a href={candidate.linkedinUrl} target="_blank" rel="noopener noreferrer" className="group inline-block">
                        <h3 className="text-xl font-bold text-[--text-charcoal] group-hover:text-[--primary-indigo] group-hover:underline transition-colors duration-200">
                            {candidate.name}
                        </h3>
                    </a>
                ) : (
                    <h3 className="text-xl font-bold text-[--text-charcoal]">
                        {candidate.name}
                    </h3>
                )}
                <p className="text-[--primary-indigo] font-semibold">{candidate.title}</p>
                {candidate.location && (
                    <p className="text-sm text-[--secondary-gray] mt-1">{candidate.location}</p>
                )}
            </div>
            {candidate.linkedinUrl && (
                <a
                    href={candidate.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-400 hover:text-[--primary-indigo] transition-colors flex-shrink-0"
                    title="View LinkedIn Profile"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                    </svg>
                </a>
            )}
        </div>
        <p className="text-[--secondary-gray] mt-4 text-sm flex-grow">{candidate.summary}</p>
    </div>
);


export const CandidateList: React.FC<{ candidates: Candidate[] }> = ({ candidates }) => {
    if (candidates.length === 0) {
        return (
            <div className="text-center py-12">
                <h2 className="text-2xl font-semibold text-[--text-charcoal]">No Candidates Found</h2>
                <p className="text-[--secondary-gray] mt-2">Please go to the dashboard to start a new search.</p>
            </div>
        );
    }

    return (
        <div>
            <h1 className="text-3xl font-bold text-[--text-charcoal] mb-6">Sourced Candidates</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {candidates.map(candidate => (
                    <CandidateCard key={candidate.id} candidate={candidate} />
                ))}
            </div>
        </div>
    );
};