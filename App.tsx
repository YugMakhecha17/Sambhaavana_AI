import React, { useState, useCallback, useEffect, useRef } from 'react';
import { CSSTransition, SwitchTransition } from 'react-transition-group';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Dashboard } from './components/Dashboard';
import { CandidateList } from './components/CandidateList';
import { Analysis } from './components/Analysis';
import { analyzeCandidatesWithGemini } from './services/geminiService';
import type { Candidate, AnalysisResult, View } from './types';

const App: React.FC = () => {
    const [currentView, setCurrentView] = useState<View>('dashboard');
    const [jobBrief, setJobBrief] = useState<string>('');
    const [location, setLocation] = useState<string>('');
    const [candidates, setCandidates] = useState<Candidate[]>([]);
    const [analysisResults, setAnalysisResults] = useState<AnalysisResult[]>([]);
    const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [hasSearched, setHasSearched] = useState<boolean>(false);
    const [isAppMounted, setIsAppMounted] = useState(false);

    useEffect(() => {
        setIsAppMounted(true);
    }, []);

    const dashboardRef = useRef<HTMLDivElement>(null);
    const candidatesRef = useRef<HTMLDivElement>(null);
    const analysisRef = useRef<HTMLDivElement>(null);
    const nodeRefs: Record<View, React.RefObject<HTMLDivElement>> = {
        dashboard: dashboardRef,
        candidates: candidatesRef,
        analysis: analysisRef,
    };

    const handleSearch = useCallback(async (brief: string, loc: string) => {
        setJobBrief(brief);
        setLocation(loc);
        setAnalysisResults([]); // Reset analysis when a new search is performed
        setCandidates([]);      // Clear previous candidates
        setError(null);         // Clear previous errors

        try {
            const response = await fetch('http://localhost:5678/webhook/74e90bfc-e53b-4d1f-bd46-ec67dc2b59b7', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ jobBrief: brief, location: loc }),
            });

            if (!response.ok) {
                throw new Error(`Webhook request failed with status: ${response.status}`);
            }

            const data: any[] = await response.json();
            
            if (Array.isArray(data)) {
                const allCandidates = data
                    .filter(item => item && typeof item.name === 'string' && item.name.trim() !== '')
                    .map((item, index) => {
                        let name = item.name;
                        let title = 'No Title Provided';

                        if (name.includes(' - ')) {
                            const parts = name.split(' - ');
                            name = parts[0].trim();
                            title = parts.slice(1).join(' - ').trim();
                            title = title.replace(/^[\s|]+|[\s|]+$/g, '');
                        }

                        return {
                            id: index,
                            name: name,
                            title: title,
                            location: item.location ?? '',
                            linkedinUrl: item.profile_url ?? '',
                            summary: item.description ?? 'No summary provided.',
                        };
                    });
                setCandidates(allCandidates);
            } else {
                 throw new Error("Received unexpected data format from the server.");
            }
        } catch (err) {
            console.error("Failed to fetch candidates from webhook:", err);
            const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
            setError(`Failed to fetch candidates. Please try again. Error: ${errorMessage}`);
        } finally {
            setHasSearched(true);
        }
    }, []);

    const handleAnalysis = useCallback(async () => {
        if (!jobBrief || candidates.length === 0) return;
        
        setIsAnalyzing(true);
        setError(null);
        try {
            const results = await analyzeCandidatesWithGemini(jobBrief, candidates);
            setAnalysisResults(results);
        } catch (err) {
            console.error("Analysis failed:", err);
            setError("Failed to perform analysis. Please check the console for more details.");
        } finally {
            setIsAnalyzing(false);
        }
    }, [jobBrief, candidates]);

    useEffect(() => {
      if (hasSearched && currentView === 'dashboard') {
        setCurrentView('candidates');
      }
    }, [hasSearched, currentView]);

    const handleNavigation = (view: View) => {
        if (view === 'dashboard') {
            setJobBrief('');
            setLocation('');
            setCandidates([]);
            setAnalysisResults([]);
            setError(null);
            setHasSearched(false);
        }
        setCurrentView(view);
    };
    
    const pages: Record<View, React.ReactNode> = {
        dashboard: <Dashboard onSearch={handleSearch} />,
        candidates: <CandidateList candidates={candidates} />,
        analysis: <Analysis 
                        candidates={candidates} 
                        jobBrief={jobBrief}
                        analysisResults={analysisResults} 
                        onAnalyze={handleAnalysis}
                        isAnalyzing={isAnalyzing}
                        error={error}
                    />,
    };

    return (
        <div className={`min-h-screen flex flex-col transition-opacity duration-700 ${isAppMounted ? 'opacity-100' : 'opacity-0'}`}>
            <Header currentView={currentView} setCurrentView={handleNavigation} />
            <main className="flex-grow w-full px-4 py-8 sm:px-6 lg:px-8 flex items-center">
                <div className="w-full max-w-7xl mx-auto">
                    <SwitchTransition mode="out-in">
                        <CSSTransition
                            key={currentView}
                            nodeRef={nodeRefs[currentView]}
                            timeout={300}
                            classNames="page-fade"
                            unmountOnExit
                        >
                            <div ref={nodeRefs[currentView]} className="w-full">
                                {pages[currentView]}
                            </div>
                        </CSSTransition>
                    </SwitchTransition>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default App;