import React from 'react';
import dayjs from 'dayjs';
import { useAppContext } from '../components/AppContext';

const AnnouncementsPage: React.FC = () => {
  const { state, t } = useAppContext();
  const announcements = [...state.announcements].sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf());

  return (
    <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">{t.announcementsPage.title}</h1>
        <div className="space-y-6">
          {announcements.length > 0 ? (
            announcements.map(announcement => (
              <div key={announcement.id} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <h2 className="text-xl font-semibold text-primary-700 dark:text-primary-400">{announcement.title}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{dayjs(announcement.date).format('D MMMM BBBB')}</p>
                {announcement.imageUrl && (
                  <img 
                    src={announcement.imageUrl} 
                    alt={announcement.title} 
                    className="my-4 rounded-lg max-h-80 w-auto" 
                  />
                )}
                <div 
                  className="text-gray-700 dark:text-gray-300 space-y-2"
                  dangerouslySetInnerHTML={{ __html: announcement.content }} 
                />
              </div>
            ))
          ) : (
             <p className="text-center text-gray-500 dark:text-gray-400">{t.announcementsPage.noAnnouncements}</p>
          )}
        </div>
      </div>
    </main>
  );
};

export default AnnouncementsPage;