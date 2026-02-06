import React from "react";
import { useNavigate } from "react-router-dom";

const GoBack = () => {
    const navigate = useNavigate();

    const handleGoBack = () => {
        navigate("/handler");
    };

    return (
        <div className="lg:flex lg:flex-1 lg:justify-start">
            <button
                onClick={handleGoBack}
                className="p-2 text-sm font-semibold text-gray-600"
            >
                <span aria-hidden="true">&larr;</span> Go Back
            </button>
        </div>
    );
};

export default GoBack;
