import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { useNavigate } from "react-router-dom";
import api from "../../api";
import Header from "../Header/Header";
import { toast } from "react-toastify";
import { ToastContainer } from 'react-toastify';
import LoadingOverlay from '../Common/LoadingOverlay';
import GoBack from "../Common/GoBack";
import { useAuth } from "../../context/AuthContext";
//import useIsMobile from "../../hooks/useIsMobile"
import useTruncateFileName from "../../hooks/useTruncateFileName";

function UploadDocument() {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    //const isMobile = useIsMobile();
    const truncateFileName = useTruncateFileName();

    const { user } = useAuth();

    const onDrop = useCallback((acceptedFiles, fileRejections) => {
        // Handle valid files
        if (acceptedFiles.length > 0) {
            const uploadedFile = acceptedFiles[0];
            setFile(Object.assign(uploadedFile, { preview: URL.createObjectURL(uploadedFile) }));
        }

        // Handle rejected files
        fileRejections.forEach(rejection => {
            rejection.errors.forEach(error => {
                if (error.code === 'file-too-large') {
                    toast.error("File is too large. Max allowed size is 3MB.");
                } else if (error.code === 'file-invalid-type') {
                    toast.error("Unsupported file type. Only PDF, DOCX, and CSV are allowed.");
                } else {
                    toast.error(error.message);
                }
            });
        });
    }, []);

    const removeFile = () => {
        if (file) URL.revokeObjectURL(file.preview); // Clean up memory
        setFile(null);
    };

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            "application/pdf": [".pdf"],
            "application/msword": [".doc"],
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
            "text/csv": [".csv"],
        }, // Accept PDFs, Word docs, and CSVs
        maxFiles: 1,
        maxSize: 3 * 1024 * 1024, // 3MB
    });

    // const truncateFileName = (fileName, maxLength = 60) => {
    //     if (isMobile) maxLength = 12;
    //     if (fileName.length <= maxLength) return fileName;

    //     const extIndex = fileName.lastIndexOf('.');
    //     const nameOnly = fileName.slice(0, extIndex);
    //     const ext = fileName.slice(extIndex);

    //     return nameOnly.slice(0, maxLength - ext.length - 3) + '...' + ext;
    // }



    const getSummary = async () => {
        try {
            setLoading(true);  // Start loading

            const formData = new FormData();
            formData.append("file", file); // Ensure 'file' is a File object

            const response = await api.post('/upload/', formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            const summary = response.data.summary;  // Extract the summary returned by FastAPI

            navigate("/document-details", {
                state: {
                    fileName: truncateFileName(file.name),
                    fileSize: (file.size / 1024).toFixed(2) + "KB",
                    summary: summary,
                    docId: response.data.doc_id,
                    user: user
                }
            });
        } catch (error) {
            console.error('Error submitting transaction:', error);
            toast.error("Something went wrong!! Please try again.");
        }
        finally {
            setLoading(false);  // Stop loading
        }
    };

    return (
        <>
            <LoadingOverlay loading={loading} />
            <Header />
            <div className="flex min-h-full flex-col justify-center px-6 py-12 lg:px-8">
                <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" aria-hidden="true">
                    <div className="relative left-[calc(50%-11rem)] aspect-1155/678 w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-linear-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" style={{ clipPath: "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)" }}></div>
                </div>

                <div className="flex pt-10">
                    <GoBack />
                    <div className="lg:flex lg:flex-1 lg:justify-end"></div>
                </div>
                <div className="flex min-h-full justify-center p-6 lg:px-8 lg:w-full">
                    {!file ? (
                        // File Upload UI

                        <div
                            {...getRootProps()}
                            className="cursor-pointer h-100 w-200 items-center m-12 p-12 flex justify-center bg-white shadow-xl rounded-xl">
                            <input {...getInputProps()} />
                            <div className="text-center">
                                <span className="inline-flex p-12 justify-center items-center size-16 bg-gray-100 text-gray-800 rounded-full">
                                    <svg
                                        className="shrink-0 size-6"
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="24"
                                        height="24"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                        <polyline points="17 8 12 3 7 8"></polyline>
                                        <line x1="12" x2="12" y1="3" y2="15"></line>
                                    </svg>
                                </span>
                                <div className="mt-4 text-lg text-gray-600">
                                    {isDragActive ? (
                                        <p className="text-blue-600">Drop the file here...</p>
                                    ) : (
                                        <p>
                                            Drag & drop a file here, or{" "}
                                            <span className="text-blue-600 font-semibold underline">
                                                browse
                                            </span>
                                        </p>
                                    )}
                                </div>
                                <p className="mt-1 text-md text-gray-400">Acceptable Files: Word, CSV, or PDF</p>
                                <p className="mt-1 text-md text-gray-400">Max file size: 3MB</p>
                            </div>
                        </div>
                    ) : (
                        // File Preview UI
                        <div className="filePreview">
                            <div className="p-3 bg-white h-20 lg:w-200 md:w-150 w-80 shadow-xl rounded-lg flex justify-between items-center">
                                <div className="flex items-center gap-x-3">
                                    {/* Show different icons for file types */}
                                    {file.type === "application/pdf" ? (
                                        <div className="mx-auto flex size-12 shrink-0 items-center justify-center rounded-full bg-red-100 sm:mx-0 sm:size-10">
                                            <svg
                                                className="size-6 text-red-600"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                strokeWidth="1.5"
                                                stroke="currentColor"
                                                aria-hidden="true"
                                                data-slot="icon"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M4 3h16l-2 18H6L4 3z"
                                                />
                                                <text x="7" y="17" fontSize="8" fill="currentColor" fontWeight="bold">PDF</text>
                                            </svg>
                                        </div>
                                    ) : file.type.includes("word") ? (
                                        <div className="mx-auto flex size-12 shrink-0 items-center justify-center rounded-full bg-blue-100 sm:mx-0 sm:size-10">
                                            <svg
                                                className="size-6 text-blue-600"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                strokeWidth="1.5"
                                                stroke="currentColor"
                                                aria-hidden="true"
                                                data-slot="icon"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M4 3h16l-2 18H6L4 3z"
                                                />
                                                <text x="6" y="17" fontSize="8" fill="currentColor" fontWeight="bold">DOC</text>
                                            </svg>
                                        </div>
                                    ) : file.type.includes("csv") ? (
                                        <div className="mx-auto flex size-12 shrink-0 items-center justify-center rounded-full bg-green-100 sm:mx-0 sm:size-10">
                                            <svg
                                                className="size-6 text-green-600"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                strokeWidth="1.5"
                                                stroke="currentColor"
                                                aria-hidden="true"
                                                data-slot="icon"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M4 3h16l-2 18H6L4 3z"
                                                />
                                                <text x="6" y="17" fontSize="8" fill="currentColor" fontWeight="bold">CSV</text>
                                            </svg>
                                        </div>
                                    ) : (
                                        <div className="mx-auto flex size-12 shrink-0 items-center justify-center rounded-full bg-gray-100 sm:mx-0 sm:size-10">
                                            <svg
                                                className="size-6 text-gray-600"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                strokeWidth="1.5"
                                                stroke="currentColor"
                                                aria-hidden="true"
                                                data-slot="icon"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M4 3h16l-2 18H6L4 3z"
                                                />
                                                <text x="6" y="17" fontSize="8" fill="currentColor" fontWeight="bold">FILE</text>
                                            </svg>
                                        </div>
                                    )}


                                    <div>
                                        <p className="text-sm font-medium text-gray-800 truncate">
                                            {truncateFileName(file.name)} ({(file.size / 1024).toFixed(2)} KB)
                                        </p>
                                    </div>
                                </div>

                                {/* Remove/Replace Button */}
                                <button
                                    onClick={removeFile}
                                    className="text-red-500 hover:text-red-700 focus:outline-none"
                                >
                                    <div className="mx-auto flex size-12 shrink-0 items-center justify-center rounded-full bg-red-100 sm:mx-0 sm:size-10">
                                        <svg
                                            className="size-6 text-red-600"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            strokeWidth="1.5"
                                            stroke="currentColor"
                                            aria-hidden="true"
                                            data-slot="icon"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M6 18L18 6M6 6l12 12"
                                            />
                                        </svg>
                                    </div>

                                </button>
                            </div>
                            <div className="flex justify-center align-center p-12 m-4">
                                <button type="button"
                                    className="rounded-md bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                                    onClick={getSummary}>
                                    Generate Summary
                                </button>
                            </div>
                        </div>

                    )}
                </div>

                <div className="absolute inset-x-0 top-6 -z-10 transform-gpu overflow-hidden blur-3xl sm:top-6" aria-hidden="true">
                    <div className="relative left-[calc(50%+3rem)] aspect-1155/678 w-[36.125rem] -translate-x-1/2 bg-linear-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem]" style={{ clipPath: "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)" }}></div>
                </div>
            </div>
            <ToastContainer position="bottom-left" autoClose={3000} />

        </>
    );

}

export default UploadDocument;

