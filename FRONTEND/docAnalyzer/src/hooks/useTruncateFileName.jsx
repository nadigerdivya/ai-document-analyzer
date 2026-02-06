import useIsMobile from "./useIsMobile";

const useTruncateFileName = (
    mobileLength = 10,
    desktopLength = 60
) => {
    const isMobile = useIsMobile();

    const truncate = (fileName) => {
        const maxLength = isMobile ? mobileLength : desktopLength;

        if (!fileName || fileName.length <= maxLength) return fileName;

        const extIndex = fileName.lastIndexOf(".");
        if (extIndex === -1) {
            return fileName.slice(0, maxLength - 3) + "...";
        }

        const name = fileName.slice(0, extIndex);
        const ext = fileName.slice(extIndex);

        return (
            name.slice(0, maxLength - ext.length - 3) +
            "..." +
            ext
        );
    };

    return truncate;
};

export default useTruncateFileName;
