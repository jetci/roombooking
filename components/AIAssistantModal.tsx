import React, { useState } from 'react';
import { useAppContext } from './AppContext';
import dayjs, { type Dayjs } from 'dayjs';

// The GoogleGenAI SDK is no longer imported or used on the client-side.

interface AIAssistantModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuggestionSelect: (suggestion: { roomId: string; startTime: Dayjs }) => void;
}

interface AISuggestion {
    roomId: string;
    suggestedStartTimeISO: string;
    reasoning: string;
    roomName?: string;
}

const AIAssistantModal: React.FC<AIAssistantModalProps> = ({ isOpen, onClose, onSuggestionSelect }) => {
    const { state, t } = useAppContext();
    const [prompt, setPrompt] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [suggestion, setSuggestion] = useState<AISuggestion | null>(null);

    const handleFindRoom = async () => {
        if (!prompt.trim()) {
            setError(t.ai.error.noPrompt);
            return;
        }

        setIsLoading(true);
        setError(null);
        setSuggestion(null);

        try {
            // The AI logic is now on the backend, called via a relative API path.
            const response = await fetch('/api/ai-assistant', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    prompt,
                    rooms: state.rooms,
                    bookings: state.bookings,
                }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ error: t.ai.error.generic }));
                throw new Error(errorData.error || t.ai.error.backendConnection);
            }

            const parsedSuggestion: AISuggestion = await response.json();

            const suggestedRoom = state.rooms.find(r => r.id === parsedSuggestion.roomId);
            if (!suggestedRoom || !dayjs(parsedSuggestion.suggestedStartTimeISO).isValid()) {
                throw new Error("AI returned an invalid suggestion.");
            }

            setSuggestion({ ...parsedSuggestion, roomName: suggestedRoom.name });

        } catch (e: any) {
            console.error("Error calling AI assistant backend:", e);
            setError(e.message || t.ai.error.backendConnection);
        } finally {
            setIsLoading(false);
        }
    };

    const handleBookSuggestion = () => {
        if (suggestion) {
            onSuggestionSelect({
                roomId: suggestion.roomId,
                startTime: dayjs(suggestion.suggestedStartTimeISO),
            });
        }
    };
    
    const handleClose = () => {
        // Reset state on close
        setPrompt('');
        setError(null);
        setSuggestion(null);
        setIsLoading(false);
        onClose();
    }

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4" aria-modal="true" role="dialog" onClick={handleClose}>
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 sm:p-8 w-full max-w-lg m-4 shadow-xl transform transition-all" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
                        <svg className="w-6 h-6 mr-2 text-primary-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                        {t.ai.title}
                    </h2>
                    <button onClick={handleClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>

                <p className="text-gray-600 dark:text-gray-400 mb-4">
                    {t.ai.description} <em className="text-gray-500 dark:text-gray-500">{t.ai.example}</em>.
                </p>

                <div className="space-y-4">
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder={t.ai.placeholder}
                        className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-primary-500"
                        rows={3}
                        disabled={isLoading}
                        aria-label="Meeting requirements"
                    />
                    <button
                        onClick={handleFindRoom}
                        disabled={isLoading}
                        className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:bg-primary-400 dark:disabled:bg-primary-800 disabled:cursor-not-allowed"
                    >
                        {isLoading ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                {t.ai.findingRoom}
                            </>
                        ) : t.ai.findRoom}
                    </button>
                </div>

                {error && <div className="mt-4 p-3 bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 rounded-md text-sm">{error}</div>}

                {suggestion && (
                    <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 animate-fade-in">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white">{t.ai.suggestionFound}</h3>
                        <div className="mt-2 space-y-1 text-gray-600 dark:text-gray-300">
                           <p><strong className="font-medium text-gray-900 dark:text-white">{t.ai.room}:</strong> {suggestion.roomName}</p>
                           <p><strong className="font-medium text-gray-900 dark:text-white">{t.ai.when}:</strong> {dayjs(suggestion.suggestedStartTimeISO).format('dddd, D MMMM BBBB [เวลา] HH:mm')}</p>
                        </div>
                        <blockquote className="mt-3 pl-3 border-l-4 border-gray-300 dark:border-gray-500">
                           <p className="text-gray-600 dark:text-gray-400 italic">"{suggestion.reasoning}"</p>
                        </blockquote>
                        <button
                            onClick={handleBookSuggestion}
                            className="mt-4 w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                        >
                            {t.ai.bookThisRoom}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AIAssistantModal;