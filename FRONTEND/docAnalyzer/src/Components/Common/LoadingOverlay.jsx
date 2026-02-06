import Spinner from "./Spinner";

const LoadingOverlay = ({ loading }) => {
    if (!loading) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Blur background */}
            <div className="absolute inset-0 bg-white/60 backdrop-blur-sm"></div>

            {/* Spinner */}
            <div className="relative z-10">
                <Spinner size={60} />
            </div>
        </div>
    );
};

export default LoadingOverlay;
