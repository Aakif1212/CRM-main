import React from 'react';
import { useParams } from 'react-router-dom';
import comingSoonImage from '../../assets/image.png';

const ComingSoon = () => {
    const { id } = useParams();

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#F8FAFC] to-[#E2E8F0] px-4">
            <div className="max-w-md w-full text-center">
                {/* Image */}
                <div className="mb-8 flex justify-center">
                    <img 
                        src={comingSoonImage} 
                        alt="Coming Soon" 
                        className="w-64 h-64 object-contain"
                    />
                </div>
                
                {/* Coming Soon Text */}
                <h1 className="text-4xl font-bold text-[#1E293B] mb-4">
                    Coming Soon
                </h1>
                <p className="text-lg text-[#64748B]">
                    This page is under development. Check back soon!
                </p>
            </div>
        </div>
    );
};

export default ComingSoon;

