import React, { useState, useRef, useEffect } from 'react';
import { CSSTransition, SwitchTransition } from 'react-transition-group';

interface DashboardProps {
  onSearch: (jobBrief: string, location: string) => Promise<void>;
}

const style = document.createElement('style');
style.innerHTML = `
  .step-fade-enter { opacity: 0; transform: translateY(20px); }
  .step-fade-enter-active { opacity: 1; transform: translateY(0); transition: opacity 300ms, transform 300ms; }
  .step-fade-exit { opacity: 1; transform: translateY(0); }
  .step-fade-exit-active { opacity: 0; transform: translateY(-20px); transition: opacity 300ms, transform 300ms; }
`;
document.head.appendChild(style);

const placeholders = [
  "e.g., Data Scientist in Bangalore with Python & ML experience...",
  "e.g., React Developer with 3+ years experience and knowledge of TypeScript...",
  "e.g., Senior Product Manager for a B2B SaaS company..."
];

export const Dashboard: React.FC<DashboardProps> = ({ onSearch }) => {
  const [jobBrief, setJobBrief] = useState('');
  const [location, setLocation] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [placeholder, setPlaceholder] = useState(placeholders[0]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeout = useRef<number | null>(null);

  const step1Ref = useRef<HTMLDivElement>(null);
  const step2Ref = useRef<HTMLDivElement>(null);
  const nodeRef = currentStep === 1 ? step1Ref : step2Ref;

  useEffect(() => {
    let charIndex = 0;
    let placeholderIndex = 0;
    let isDeleting = false;

    const type = () => {
        const currentPlaceholder = placeholders[placeholderIndex];
        let displayText = currentPlaceholder.substring(0, charIndex);
        setPlaceholder(displayText);
        
        if (!isDeleting && charIndex < currentPlaceholder.length) {
            charIndex++;
            typingTimeout.current = window.setTimeout(type, 80);
        } else if (isDeleting && charIndex > 0) {
            charIndex--;
            typingTimeout.current = window.setTimeout(type, 40);
        } else {
            isDeleting = !isDeleting;
            if (!isDeleting) {
                placeholderIndex = (placeholderIndex + 1) % placeholders.length;
            }
            typingTimeout.current = window.setTimeout(type, isDeleting ? 2000 : 500);
        }
    };
    
    typingTimeout.current = window.setTimeout(type, 1000);

    return () => {
        if (typingTimeout.current) clearTimeout(typingTimeout.current);
    };
  }, []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result;
        if (typeof text === 'string') {
          setJobBrief(text);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };
  
  const handleNext = () => {
    if (jobBrief.trim()) {
      setCurrentStep(2);
    }
  };

  const handleBack = () => {
    setCurrentStep(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (jobBrief.trim() && location.trim()) {
      setIsSubmitting(true);
      await onSearch(jobBrief, location);
      setIsSubmitting(false);
    }
  };
  
  if (isSubmitting) {
    return (
      <div className="flex flex-col items-center justify-center text-center mt-20 min-h-[40vh]">
        <svg className="animate-spin h-10 w-10 text-[--primary-indigo] mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <h2 className="text-2xl font-semibold text-[--text-charcoal]">Finding Candidates...</h2>
        <p className="text-[--secondary-gray] mt-2">Our AI is searching for the best talent for you.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center pt-10 min-h-[60vh]">
      <SwitchTransition mode="out-in">
        <CSSTransition
          key={currentStep}
          nodeRef={nodeRef}
          timeout={300}
          classNames="step-fade"
        >
          {currentStep === 1 ? (
              <div ref={step1Ref} className="w-full max-w-3xl text-center">
                 <div className="bg-white p-8 rounded-xl shadow-md border border-slate-200">
                    <h1 className="text-4xl font-bold text-[--text-charcoal] tracking-tight">Describe who you're looking for.</h1>
                    <p className="mt-2 text-md text-[--secondary-gray]">Enter a role, skills, or a full job description</p>
                    <div className="relative w-full mt-8">
                        <span className="absolute top-4 left-5 text-slate-400">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002 2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        </span>
                        <textarea
                            aria-label="Job Brief"
                            value={jobBrief}
                            onChange={(e) => setJobBrief(e.target.value)}
                            placeholder={placeholder}
                            rows={5}
                            className="w-full p-4 pl-14 text-lg bg-white border border-slate-200 rounded-xl text-[--secondary-gray] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[--primary-indigo] transition"
                        />
                    </div>
                 </div>
                 <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept=".txt"
                />
                <div className="mt-6 flex justify-center items-center gap-4">
                    <button
                        type="button"
                        onClick={handleUploadClick}
                        className="inline-flex items-center px-4 py-2 border border-slate-300 text-sm font-medium rounded-md text-[--secondary-gray] bg-white transition-all duration-200 hover:bg-slate-50 hover:border-slate-400 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[--primary-indigo]"
                    >
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                       </svg>
                       Upload .txt File
                    </button>
                    <button
                      onClick={handleNext}
                      disabled={!jobBrief.trim()}
                      className="inline-flex items-center px-8 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-slate-600 transition-all duration-200 hover:bg-slate-700 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-700 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:transform-none"
                    >
                      Next
                    </button>
                </div>
              </div>
            ) : (
              <div ref={step2Ref} className="w-full max-w-3xl text-center">
                <form onSubmit={handleSubmit}>
                  <div className="bg-white p-8 rounded-xl shadow-md border border-slate-200">
                      <h1 className="text-4xl font-bold text-[--text-charcoal] tracking-tight">Where should we look?</h1>
                      <p className="mt-2 text-md text-[--secondary-gray]">Enter a city, country, or "Remote".</p>
                      <div className="relative w-full max-w-md mt-8 mx-auto">
                          <span className="absolute top-1/2 left-5 -translate-y-1/2 text-slate-400">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                          </span>
                          <input
                            aria-label="Location"
                            type="text"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder="e.g., Bengaluru, India"
                            className="w-full p-4 pl-14 text-lg bg-white border border-slate-200 rounded-xl text-[--secondary-gray] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[--primary-indigo] transition"
                            autoFocus
                          />
                      </div>
                  </div>
                  <div className="mt-8 flex justify-center items-center gap-4">
                    <button
                      type="button"
                      onClick={handleBack}
                      className="px-8 py-2 border border-slate-300 text-base font-medium rounded-md text-[--secondary-gray] bg-white transition-all duration-200 hover:bg-slate-50 hover:border-slate-400 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[--primary-indigo]"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={!location.trim()}
                      className="inline-flex items-center px-8 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-slate-600 transition-all duration-200 hover:bg-slate-700 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-700 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:transform-none"
                    >
                      Find Candidates
                    </button>
                  </div>
                </form>
              </div>
            )}
        </CSSTransition>
      </SwitchTransition>
    </div>
  );
};