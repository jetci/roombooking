import React, { useState, useEffect } from 'react';
import { useAppContext } from './AppContext';

interface CaptchaProps {
    onVerificationChange: (isValid: boolean) => void;
}

const Captcha: React.FC<CaptchaProps> = ({ onVerificationChange }) => {
    // FIX: Use 't' from useAppContext for translations instead of direct import.
    const { t } = useAppContext();
    const [num1, setNum1] = useState(0);
    const [num2, setNum2] = useState(0);
    const [userAnswer, setUserAnswer] = useState('');

    useEffect(() => {
        // Generate new numbers on mount
        setNum1(Math.floor(Math.random() * 10) + 1);
        setNum2(Math.floor(Math.random() * 10) + 1);
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const answer = e.target.value;
        setUserAnswer(answer);
        if (parseInt(answer, 10) === num1 + num2) {
            onVerificationChange(true);
        } else {
            onVerificationChange(false);
        }
    };

    return (
        <div className="flex items-center space-x-2 bg-gray-100 dark:bg-gray-700/50 p-3 rounded-lg">
            <label htmlFor="captcha" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {t.captcha.prompt} <span className="font-bold">{num1} + {num2} = ?</span>
            </label>
            <input
                id="captcha"
                type="number"
                value={userAnswer}
                onChange={handleChange}
                required
                className="w-24 p-2 border border-gray-300 rounded-md dark:bg-gray-900 dark:border-gray-600 dark:text-white"
                aria-label={t.captcha.placeholder}
            />
        </div>
    );
};

export default Captcha;
