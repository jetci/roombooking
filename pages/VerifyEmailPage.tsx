import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAppContext } from '../components/AppContext';

const VerifyEmailPage: React.FC = () => {
    const { userId } = useParams<{ userId: string }>();
    const { state, dispatch, t } = useAppContext();
    const [message, setMessage] = useState(t.auth.verifyingEmail);

    useEffect(() => {
        if (userId) {
            const user = state.users.find(u => u.id === userId);
            if (user) {
                if (user.isVerified) {
                    setMessage(t.auth.emailAlreadyVerified);
                } else {
                    dispatch({ type: 'VERIFY_USER', payload: userId });
                    setMessage(t.auth.emailVerificationSuccess);
                }
            } else {
                setMessage(t.auth.invalidVerificationLink);
            }
        }
    }, [userId, dispatch, state.users, t]);

    return (
        <div className="container mx-auto flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white dark:bg-gray-800 p-10 rounded-xl shadow-lg text-center">
                 <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{message}</h1>
                <Link to="/login" className="mt-4 inline-block bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700">
                    {t.auth.goToLogin}
                </Link>
            </div>
        </div>
    );
};

export default VerifyEmailPage;