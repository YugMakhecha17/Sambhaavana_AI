import React from 'react';

export const Footer: React.FC = () => {
    return (
        <footer className="bg-white/80 backdrop-blur-sm border-t border-slate-200 mt-auto">
            <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 text-center text-sm text-[--secondary-gray]">
                <p>&copy; {new Date().getFullYear()} Yug Makhecha. All rights reserved.</p>
                <div className="mt-2 flex justify-center items-center space-x-4">
                    <a href="#" className="hover:text-[--text-charcoal] transition-colors">Privacy Policy</a>
                    <span className="text-slate-300">|</span>
                    <a href="#" className="hover:text-[--text-charcoal] transition-colors">Terms of Service</a>
                </div>
            </div>
        </footer>
    );
};