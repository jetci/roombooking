import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth'; // Import the new useAuth hook
import Captcha from './Captcha';
import { Role } from '../types';
import { useAppContext } from './AppContext'; // Keep useAppContext for translation (t)

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isCaptchaVerified, setIsCaptchaVerified] = useState(false);
  const { t } = useAppContext(); // Only use useAppContext for translation
  const { login, quickLogin, logout, getCurrentUser } = useAuth(); // Use the new useAuth hook
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null); // Local error state for Login component

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null); // Clear previous errors

    if (!isCaptchaVerified) {
      setError(t.auth.error.captchaRequired); // Set error if captcha not verified
      return;
    }
    
    const success = await login(email, password);
    if (success) {
      navigate('/dashboard');
    } else {
      setError(t.auth.error.invalidCredentials); // Assuming login returns false on failure
    }
  };
  
  const handleQuickLogin = async (role: Role) => {
    setError(null); // Clear previous errors
    const credentials: { [key in Role]?: { email: string, password: string } } = {
      [Role.ADMIN]: { email: 'admin@example.com', password: 'password' },
      [Role.STAFF]: { email: 'staff@example.com', password: 'password' },
      [Role.USER]: { email: 'user@example.com', password: 'password' },
    };

    const creds = credentials[role];
    if (!creds) {
        setError(`No demo credentials for role: ${role}`);
        return;
    }
    
    // Assuming quickLogin in useAuth can handle finding the user by credentials
    const success = await quickLogin(creds.email, creds.password); // Modify quickLogin in useAuth to accept email/password
    if (success) {
      navigate('/dashboard');
    } else {
      setError(`Could not quick login for role: ${role}`);
    }
  };

  return (
    <div className="container mx-auto flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white dark:bg-gray-800 p-10 rounded-xl shadow-lg">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-white">
            {t.auth.loginTitle}
          </h2>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && <div className="p-3 bg-red-100 text-red-700 rounded-md">{error}</div>}
          {!isCaptchaVerified && !error && <div className="p-3 bg-yellow-100 text-yellow-700 rounded-md">{t.auth.error.captchaRequired}</div>}
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="email-address" className="sr-only">{t.auth.emailPlaceholder}</label>
              <input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 placeholder-gray-500 text-gray-900 dark:text-white dark:bg-gray-700 rounded-t-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm"
                placeholder={t.auth.emailPlaceholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">{t.auth.passwordPlaceholder}</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 placeholder-gray-500 text-gray-900 dark:text-white dark:bg-gray-700 rounded-b-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm"
                placeholder={t.auth.passwordPlaceholder}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <Captcha onVerificationChange={setIsCaptchaVerified} />

          <div>
            <button
              type="submit"
              disabled={!isCaptchaVerified}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t.auth.signIn}
            </button>
          </div>
        </form>
         <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
          {t.general.or}{' '}
          <Link to="/register" className="font-medium text-primary-600 hover:text-primary-500">
            {t.auth.createAccountPrompt}
          </Link>
        </p>
         <div className="mt-6">
            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300 dark:border-gray-600" />
                </div>
                <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">{t.auth.quickLogin}</span>
                </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
                <button type="button" onClick={() => handleQuickLogin(Role.ADMIN)} className="w-full col-span-2 inline-flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white dark:bg-gray-700 text-sm font-medium text-gray-500 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">{t.auth.admin}</button>
                <button type="button" onClick={() => handleQuickLogin(Role.STAFF)} className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white dark:bg-gray-700 text-sm font-medium text-gray-500 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">{t.auth.staff}</button>
                <button type="button" onClick={() => handleQuickLogin(Role.USER)} className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white dark:bg-gray-700 text-sm font-medium text-gray-500 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">{t.auth.user}</button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Login;