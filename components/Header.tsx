import React from 'react';
import type { View } from '../types';

interface HeaderProps {
    currentView: View;
    setCurrentView: (view: View) => void;
}

const NavLink: React.FC<{
  label: string;
  view: View;
  currentView: View;
  onClick: (view: View) => void;
}> = ({ label, view, currentView, onClick }) => {
    const isActive = currentView === view;
    return (
        <button
            onClick={() => onClick(view)}
            className={`nav-link-underline relative py-2 px-1 text-base font-semibold transition-colors duration-200 ${
                isActive 
                ? 'text-[--primary-indigo]' 
                : 'text-slate-700 hover:text-[--primary-indigo]'
            } ${isActive ? 'active' : ''}`}
        >
            {label}
        </button>
    );
};

export const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView }) => {
    return (
        <header className="bg-white/80 backdrop-blur-sm shadow-sm sticky top-0 z-50 border-b border-slate-200">
            <nav className="px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16 max-w-7xl mx-auto">
                    <div className="flex-shrink-0">
                         <h1 className="text-[--text-charcoal] text-2xl font-bold tracking-tight select-none">
                            <span className="font-devanagari text-3xl text-[--primary-indigo] align-middle inline-block">सम्</span>
                            <span className="align-middle inline-block">bhaavana </span>
                            <span className="align-middle inline-block font-extrabold">AI</span>
                        </h1>
                    </div>
                    <div className="hidden md:block">
                        <div className="ml-10 flex items-baseline space-x-8">
                           <NavLink label="Dashboard" view="dashboard" currentView={currentView} onClick={setCurrentView} />
                           <NavLink label="Sourced Candidates" view="candidates" currentView={currentView} onClick={setCurrentView} />
                           <NavLink label="Analysis" view="analysis" currentView={currentView} onClick={setCurrentView} />
                        </div>
                    </div>
                </div>
            </nav>
        </header>
    );
};