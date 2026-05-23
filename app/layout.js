import './globals.css';
import DevCleaner from './components/DevCleaner';

export const metadata = {
  title: 'Happy Plants',
  description: 'ניהול השקיה אישי',
};

export default function RootLayout({ children }) {
  return (
    <html lang="he" dir="rtl">
      <body>
        <DevCleaner />
        {children}
      </body>
    </html>
  );
}