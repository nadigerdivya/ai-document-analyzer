import React, { useState, useEffect, useRef } from 'react'
import Header from "../Header/Header";
import { useLocation } from "react-router-dom";
import api from "../../api";
import GoBack from '../Common/GoBack';

function DocumentDetails() {
    const location = useLocation();
    const { fileName, fileSize, summary, docId } = location.state || {};

    const [messages, setMessages] = useState([]);
    const [question, setQuestion] = useState("");
    const [loading, setLoading] = useState(false);

    const askQuestion = async () => {
        if (!question.trim() || loading) return;

        const userQuestion = question;
        setQuestion("");
        setLoading(true);

        setMessages((prev) => [
            ...prev,
            { role: "user", content: userQuestion }
        ]);

        try {
            const res = await api.post("/chat/", {
                doc_id: docId,
                question: userQuestion
            });

            setMessages((prev) => [
                ...prev,
                { role: "assistant", content: res.data.answer }
            ]);
        } catch (error) {
            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    content: "Sorry, I couldn’t answer that. Please try again."
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const chatRef = useRef(null);

    useEffect(() => {
        chatRef.current?.scrollTo({
            top: chatRef.current.scrollHeight,
            behavior: "smooth",
        });
    }, [messages]);

    return (
        <>
            <Header />
            <div className="flex min-h-full flex-col justify-center px-6 py-12 lg:px-8">
                <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" aria-hidden="true">
                    <div className="relative left-[calc(50%-11rem)] aspect-1155/678 w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-linear-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" style={{ clipPath: "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)" }}></div>
                </div>
                {/* back to main and file related details*/}
                <div className="flex pt-10">
                    <GoBack />
                    <div className="flex flex-1 justify-end">
                        <svg className="p-2 size-8 shrink-0 text-gray-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" data-slot="icon">
                            <path fillRule="evenodd" d="M15.621 4.379a3 3 0 0 0-4.242 0l-7 7a3 3 0 0 0 4.241 4.243h.001l.497-.5a.75.75 0 0 1 1.064 1.057l-.498.501-.002.002a4.5 4.5 0 0 1-6.364-6.364l7-7a4.5 4.5 0 0 1 6.368 6.36l-3.455 3.553A2.625 2.625 0 1 1 9.52 9.52l3.45-3.451a.75.75 0 1 1 1.061 1.06l-3.45 3.451a1.125 1.125 0 0 0 1.587 1.595l3.454-3.553a3 3 0 0 0 0-4.242Z" clipRule="evenodd" />
                        </svg>
                        <span className="p-2 truncate text-sm/4 font-semibold text-gray-600">{fileName}</span>
                        <span className="p-2 shrink-0 text-sm/4 font-semibold text-gray-400">{fileSize}</span>
                    </div>
                </div>

                {/* Summary and Chat Bot */}
                <div className="aiChatBox p-6 w-80 md:w-150 lg:w-300">
                    <div ref={chatRef} className="summarySection h-[500px] md:w-150 lg:w-300 lg:pl-40 overflow-y-auto">
                        {/* Summary */}
                        <div className="flex gap-2 p-2 -space-x-2 overflow-hidden">
                            <img className="inline-block size-10 rounded-full ring-2 ring-white" src="/logo.png" alt="AI" />
                            <span className="p-3 w-250 text-sm/6 text-gray-900">{summary}</span>
                        </div>


                        {/* Chat Bot */}

                        {messages.map((msg, i) => (
                            <div
                                key={i}
                                className={`mb-2 ${msg.role === "user" ? "text-right bold" : "text-left"
                                    }`}
                            >
                                <div
                                    className={`flex items-start gap-2 p-2 ${msg.role === "user" ? "flex-row-reverse justify-end" : "justify-start"
                                        }`}
                                >
                                    <img className="inline-block size-10 rounded-full ring-2 ring-white"
                                        src={msg.role === 'user' ? "/User.png" : "/logo.png"}
                                        alt={msg.role === 'user' ? "User" : "AI"} />
                                    <span className="p-3 w-250 text-sm/6 text-gray-900">{msg.content}</span>
                                </div>

                            </div>
                        ))}


                        {loading && (
                            <p className="text-gray-400 text-sm">Analyzer is typing…</p>
                        )}
                    </div>

                    <div className="queryForm lg:pl-40 md:w-150 lg:w-300">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                askQuestion();
                            }}>
                            <label htmFor="chat" className="sr-only">Ask your query...</label>
                            <div className="flex items-center px-3 py-2 rounded-lg bg-indigo-200 dark:bg-indigo-300">
                                <textarea id="chat" rows="1"
                                    className="block mx-4 p-2.5 w-full text-sm text-gray-900 bg-white rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                                    placeholder="Ask your query..."
                                    value={question}
                                    onChange={(e) => setQuestion(e.target.value)}></textarea>
                                <button type="submit"
                                    className="inline-flex justify-center p-2 text-blue-600 rounded-full cursor-pointer hover:bg-blue-100 dark:text-blue-500 dark:hover:bg-gray-600">
                                    <svg className="w-5 h-5 rotate-90 rtl:-rotate-90" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 18 20">
                                        <path d="m17.914 18.594-8-18a1 1 0 0 0-1.828 0l-8 18a1 1 0 0 0 1.157 1.376L8 18.281V9a1 1 0 0 1 2 0v9.281l6.758 1.689a1 1 0 0 0 1.156-1.376Z" />
                                    </svg>
                                    <span className="sr-only">Send message</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                <div className="absolute inset-x-0 top-6 -z-10 transform-gpu overflow-hidden blur-3xl sm:top-6" aria-hidden="true">
                    <div className="relative left-[calc(50%+3rem)] aspect-1155/678 w-[36.125rem] -translate-x-1/2 bg-linear-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem]" style={{ clipPath: "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)" }}></div>
                </div>
            </div>
        </>
    )
}

export default DocumentDetails