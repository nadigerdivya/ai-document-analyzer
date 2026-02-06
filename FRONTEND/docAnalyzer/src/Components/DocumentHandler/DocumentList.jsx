import React, { useState } from 'react'
import { useNavigate } from "react-router-dom";
import Header from "../Header/Header";
import api from "../../api";
import LoadingOverlay from '../Common/LoadingOverlay';
import { toast } from "react-toastify";
import { ToastContainer } from 'react-toastify';
import useIsMobile from "../../hooks/useIsMobile";
import useTruncateFileName from "../../hooks/useTruncateFileName";

function DocumentList({ handleUploadDocument }) {
    const [opening, setOpening] = useState(false);
    const navigate = useNavigate();
    const isMobile = useIsMobile();
    const truncateFileName = useTruncateFileName();
    const documents = [
        {
            id: "resume-1",
            title: "Divyashree Ramesh Nadiger Resume",
            fileName: "Divyashree_Nadiger_Resume.pdf",
            filePath: "/Divyashree_Nadiger_Resume.pdf",
            fileSize: "145 KB"
        },
        {
            id: "cover-1",
            title: "Cover letter",
            fileName: "CoverLetter.docx",
            filePath: "/CoverLetter.docx",
            fileSize: "16 KB"
        }
    ];

    const uploadFromPublic = async (doc) => {
        // Fetch the file
        const response = await fetch(doc.filePath);
        const blob = await response.blob();

        // Convert to File
        const file = new File([blob], doc.fileName, {
            type: blob.type
        });

        const formData = new FormData();
        formData.append("file", file);

        const res = await api.post("/upload/", formData, {
            headers: { "Content-Type": "multipart/form-data" }
        });

        let docId = res.data.doc_id, summary = res.data.summary;
        return { docId, summary }
    };

    const handleOpenDocument = async (doc) => {
        if (opening) return;

        setOpening(true);
        try {
            const { docId, summary } = await uploadFromPublic(doc);

            navigate("/document-details", {
                state: {
                    docId,
                    fileName: isMobile ? truncateFileName(doc.fileName) : doc.fileName,
                    fileSize: doc.fileSize,
                    summary
                }
            });
        } catch (e) {
            console.error(e);
            toast.error("Something went wrong!! Please try again.");
        } finally {
            setOpening(false);
        }
    };

    const createdAt = Date.now() - 3 * 60 * 60 * 1000; // example: 3 hours ago

    const timeAgo = (timestamp) => {
        const now = Date.now();
        const diff = Math.floor((now - timestamp) / 1000); // seconds

        if (diff < 60) return `${diff}s ago`;
        if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
        if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
        return `${Math.floor(diff / 86400)}d ago`;
    }

    return (
        <>
            <LoadingOverlay loading={opening} />
            <Header />
            <div className="flex min-h-full flex-col justify-center lg:px-6 lg:py-12 lg:px-8">
                <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" aria-hidden="true">
                    <div className="relative left-[calc(50%-11rem)] aspect-1155/678 w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-linear-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" style={{ clipPath: "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)" }}></div>
                </div>
                <div className="documentsList">
                    <div className="grid justify-items-end">
                        <div className="pt-10 pr-6">
                            <button type="button"
                                className="rounded-md bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                                onClick={handleUploadDocument}>
                                {isMobile ? "+ New" : "+ New Document"}
                            </button>
                        </div>
                    </div>
                    <div className="pt-10 pl-6 w-80 md:pl-20 md:w-150 lg:pl-30 lg:w-200">
                        <ul role="list" className="divide-y divide-gray-300">
                            {documents.map((doc) => (
                                <li key={doc.id} className="flex justify-between gap-x-6 py-5">
                                    <div className="flex min-w-0 gap-x-4">
                                        <div className="min-w-0 flex-auto">
                                            <p className="text-sm font-semibold text-gray-900">
                                                {doc.title}
                                            </p>
                                            <p className="mt-1 truncate text-xs text-gray-500">
                                                Last used{" "}
                                                <time dateTime={new Date(createdAt).toISOString()}>
                                                    {timeAgo(createdAt)}
                                                </time>
                                            </p>
                                        </div>
                                    </div>

                                    <div className="shrink-0 sm:flex sm:flex-col sm:items-end">
                                        <button
                                            type="button"
                                            onClick={() => handleOpenDocument(doc)}
                                            className="inline-flex items-center rounded-md bg-indigo-500 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-600"
                                        >
                                            {isMobile ? " > " : "Open"}
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>

                    </div>
                </div>


                <div className="absolute inset-x-0 top-6 -z-10 transform-gpu overflow-hidden blur-3xl sm:top-6" aria-hidden="true">
                    <div className="relative left-[calc(50%+3rem)] aspect-1155/678 w-[36.125rem] -translate-x-1/2 bg-linear-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem]" style={{ clipPath: "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)" }}></div>
                </div>
            </div>
            <ToastContainer position="bottom-left" autoClose={3000} />
        </>
    )
}

export default DocumentList
