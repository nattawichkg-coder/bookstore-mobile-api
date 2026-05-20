import './globals.css';
import MusicPlayer from './components/MusicPlayer';

export const metadata = {
  title: 'The Inkwell — ร้านหนังสือออนไลน์',
  description: 'ร้านหนังสือออนไลน์ คัดสรรหนังสือคุณภาพ',
  icons: {
    icon: "/logo.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="th">
      <body>
        <MusicPlayer />
        {children}
      </body>
    </html>
  );
}