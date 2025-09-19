import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppContext } from './AppContext';
import { useAuth } from '../hooks/useApi';
import { Role, type User } from '../types';
import Captcha from './Captcha';

const Register: React.FC = () => {
  const { t } = useAppContext();
  const { register, loading, error: authError } = useAuth();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    organization: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [isCaptchaVerified, setIsCaptchaVerified] = useState(false);
  const [success, setSuccess] = useState('');
  const [validationError, setValidationError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');
    setSuccess('');

    if (Object.values(formData).some(val => val === '')) {
      setValidationError(t.general.error.fillAllFields);
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setValidationError(t.auth.error.passwordsDoNotMatch);
      return;
    }
    if (formData.password.length < 8) {
      setValidationError(t.auth.error.passwordLength);
      return;
    }
    if (!isCaptchaVerified) {
      setValidationError(t.auth.error.captchaRequired);
      return;
    }

    const success = await register({
      firstName: formData.firstName,
      lastName: formData.lastName,
      organization: formData.organization,
      phone: formData.phone,
      email: formData.email,
      password: formData.password,
    });

    if (success) {
      setSuccess(t.auth.registrationSuccessMessage);
    }
  };

  if (success) {
    return (
      <div className="container mx-auto flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8 bg-white dark:bg-gray-800 p-10 rounded-xl shadow-lg text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{t.auth.registrationSuccessTitle}</h2>
          <p className="text-green-600 dark:text-green-400">{success}</p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {t.auth.registrationSuccessNote}
          </p>
          <Link 
            to={`/verify/${registeredUserId}`} 
            className="mt-4 inline-block bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700"
          >
            {t.auth.verifyYourEmail}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white dark:bg-gray-800 p-10 rounded-xl shadow-lg">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-white">
            {t.auth.registerTitle}
          </h2>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {validationError && <div className="p-3 bg-red-100 text-red-700 rounded-md">{validationError}</div>}
          {authError && <div className="p-3 bg-red-100 text-red-700 rounded-md">{authError}</div>}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <input name="firstName" type="text" placeholder={t.auth.firstNamePlaceholder} required value={formData.firstName} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"/>
             <input name="lastName" type="text" placeholder={t.auth.lastNamePlaceholder} required value={formData.lastName} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"/>
          </div>
           <input name="organization" type="text" placeholder={t.auth.organizationPlaceholder} required value={formData.organization} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"/>
           <input name="phone" type="tel" placeholder={t.auth.phonePlaceholder} required value={formData.phone} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"/>
           <input name="email" type="email" placeholder={t.auth.emailPlaceholder} required autoComplete="email" value={formData.email} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"/>
           <input name="password" type="password" placeholder={t.auth.passwordMinChar} required autoComplete="new-password" value={formData.password} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"/>
           <input name="confirmPassword" type="password" placeholder={t.auth.confirmPasswordPlaceholder} required autoComplete="new-password" value={formData.confirmPassword} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"/>
          
          <Captcha onVerificationChange={setIsCaptchaVerified} />

          <div>
            <button 
              type="submit" 
              disabled={loading || !isCaptchaVerified}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'กำลังลงทะเบียน...' : t.nav.register}
            </button>
          </div>
        </form>
         <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
          {t.auth.alreadyHaveAccount}{' '}
          <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
            {t.auth.signIn}
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;